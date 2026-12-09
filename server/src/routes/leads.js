import { Router } from 'express';
import Lead, { STATUSES, SOURCES } from '../models/Lead.js';
import Activity, { logActivity } from '../models/Activity.js';
import FollowUp from '../models/FollowUp.js';
import { buildFilter } from '../leadFilter.js';
import { isOverdue, parseDueDate, startOfDayIST } from '../followUpRules.js';

const router = Router();

// Only these fields can be set from a request. Anything else is ignored,
// so nobody can send { isDeleted: true } or { _id: ... } through the form.
const EDITABLE = ['name', 'mobile', 'email', 'course', 'source', 'status'];

const pick = (body = {}) =>
  Object.fromEntries(EDITABLE.filter((field) => field in body).map((field) => [field, body[field]]));

// Finds a lead that has not been deleted, or answers 404
async function findLead(req, res) {
  const lead = await Lead.findOne({ _id: req.params.id, isDeleted: false });
  if (!lead) res.status(404).json({ message: 'Lead not found' });
  return lead;
}

// Dropdown choices for the forms. Declared before '/:id' so "options" is not read as an id.
router.get('/options', (req, res) => {
  res.json({ statuses: STATUSES, sources: SOURCES });
});

router.get('/', async (req, res) => {
  const leads = await Lead.find(buildFilter(req.query)).sort({ createdAt: -1 });
  res.json(leads);
});

router.post('/', async (req, res) => {
  const lead = await new Lead(pick(req.body)).save();
  await logActivity(lead._id, 'created', `Lead created with status ${lead.status}`);
  res.status(201).json(lead);
});

router.get('/:id', async (req, res) => {
  const lead = await findLead(req, res);
  if (lead) res.json(lead);
});

router.put('/:id', async (req, res) => {
  const lead = await findLead(req, res);
  if (!lead) return;
  const previousStatus = lead.status;
  lead.set(pick(req.body));
  await lead.save();
  // Only record a history row when the status really changed
  if (lead.status !== previousStatus) {
    await logActivity(lead._id, 'status_change', `Status changed from ${previousStatus} to ${lead.status}`);
  }
  res.json(lead);
});

// ---- History and follow-ups of one lead ----

router.get('/:id/history', async (req, res) => {
  const lead = await findLead(req, res);
  if (!lead) return;
  res.json(await Activity.find({ lead: lead._id }).sort({ createdAt: -1 }));
});

router.post('/:id/notes', async (req, res) => {
  const lead = await findLead(req, res);
  if (!lead) return;
  const message = typeof req.body.message === 'string' ? req.body.message : '';
  res.status(201).json(await logActivity(lead._id, 'note', message));
});

router.get('/:id/followups', async (req, res) => {
  const lead = await findLead(req, res);
  if (!lead) return;
  const items = await FollowUp.find({ lead: lead._id }).sort({ done: 1, dueDate: 1 });
  res.json(items.map((item) => ({ ...item.toObject(), overdue: isOverdue(item) })));
});

router.post('/:id/followups', async (req, res) => {
  const lead = await findLead(req, res);
  if (!lead) return;

  const dueDate = parseDueDate(req.body.dueDate);
  if (!dueDate) {
    return res.status(400).json({ message: 'Please correct the highlighted fields', errors: { dueDate: 'Choose a valid date' } });
  }
  if (dueDate < startOfDayIST()) {
    return res.status(400).json({ message: 'Please correct the highlighted fields', errors: { dueDate: 'The date cannot be in the past' } });
  }

  const note = typeof req.body.note === 'string' ? req.body.note : undefined;
  const followUp = await new FollowUp({ lead: lead._id, dueDate, note }).save();
  await logActivity(lead._id, 'followup_added', `Follow-up set for ${req.body.dueDate}${note ? `: ${note}` : ''}`);
  res.status(201).json({ ...followUp.toObject(), overdue: false });
});

router.delete('/:id', async (req, res) => {
  const lead = await findLead(req, res);
  if (!lead) return;
  lead.isDeleted = true;
  await lead.save();
  res.json({ message: 'Lead deleted' });
});

export default router;
