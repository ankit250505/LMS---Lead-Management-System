import { Router } from 'express';
import Lead, { STATUSES, SOURCES } from '../models/Lead.js';
import { buildFilter } from '../leadFilter.js';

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
  res.status(201).json(lead);
});

router.get('/:id', async (req, res) => {
  const lead = await findLead(req, res);
  if (lead) res.json(lead);
});

router.put('/:id', async (req, res) => {
  const lead = await findLead(req, res);
  if (!lead) return;
  lead.set(pick(req.body));
  res.json(await lead.save());
});

router.delete('/:id', async (req, res) => {
  const lead = await findLead(req, res);
  if (!lead) return;
  lead.isDeleted = true;
  await lead.save();
  res.json({ message: 'Lead deleted' });
});

export default router;
