import { Router } from 'express';
import Lead, { STATUSES } from '../models/Lead.js';
import FollowUp from '../models/FollowUp.js';
import { startOfDayIST } from '../followUpRules.js';
import { PERIODS, bucketKeys, conversionRate, fillBuckets, statusCounts } from '../reportRules.js';

const router = Router();
const TZ = 'Asia/Kolkata';
const active = { isDeleted: false }; // deleted leads never count

// Dashboard numbers: leads per status, conversion, and follow-up workload
router.get('/summary', async (req, res) => {
  const today = startOfDayIST();
  const tomorrow = new Date(today.getTime() + 24 * 60 * 60 * 1000);

  const [statusRows, followRows] = await Promise.all([
    Lead.aggregate([{ $match: active }, { $group: { _id: '$status', n: { $sum: 1 } } }]),
    // Pending follow-ups due today or earlier, only for leads that still exist
    FollowUp.aggregate([
      { $match: { done: false, dueDate: { $lt: tomorrow } } },
      { $lookup: { from: 'leads', localField: 'lead', foreignField: '_id', as: 'l' } },
      { $match: { 'l.isDeleted': false } },
      { $group: { _id: { $cond: [{ $lt: ['$dueDate', today] }, 'overdue', 'today'] }, n: { $sum: 1 } } },
    ]),
  ]);

  const byStatus = statusCounts(statusRows, STATUSES);
  const total = Object.values(byStatus).reduce((sum, n) => sum + n, 0);
  const followUps = statusCounts(followRows, ['overdue', 'today']);

  res.json({
    total,
    byStatus,
    conversionRate: conversionRate(byStatus.Converted, total),
    followUps,
  });
});

// New leads per day / week / month: ?period=daily|weekly|monthly
router.get('/leads-over-time', async (req, res) => {
  // Own keys only: "toString" or an array must not slip through as a period
  const period = typeof req.query.period === 'string' && Object.hasOwn(PERIODS, req.query.period) ? req.query.period : 'daily';
  const keys = bucketKeys(period);
  const since = new Date(`${keys[0]}T00:00:00+05:30`);

  const rows = await Lead.aggregate([
    { $match: { ...active, createdAt: { $gte: since } } },
    {
      $group: {
        _id: {
          $dateToString: {
            format: '%Y-%m-%d',
            timezone: TZ,
            date: { $dateTrunc: { date: '$createdAt', unit: PERIODS[period].unit, timezone: TZ, startOfWeek: 'monday' } },
          },
        },
        n: { $sum: 1 },
      },
    },
  ]);

  res.json({ period, buckets: fillBuckets(keys, rows) });
});

// Which sources bring leads, and which of them convert
router.get('/sources', async (req, res) => {
  const rows = await Lead.aggregate([
    { $match: active },
    {
      $group: {
        _id: '$source',
        total: { $sum: 1 },
        converted: { $sum: { $cond: [{ $eq: ['$status', 'Converted'] }, 1, 0] } },
      },
    },
    { $sort: { total: -1 } },
  ]);

  res.json(rows.map((r) => ({ source: r._id, total: r.total, converted: r.converted, conversionRate: conversionRate(r.converted, r.total) })));
});

export default router;
