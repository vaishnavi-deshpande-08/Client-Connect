import {
  DEMO_CONTACTS,
  DEMO_CREDENTIALS,
  DEMO_LEADS,
  DEMO_NOTES,
  DEMO_TASKS,
  DEMO_USER,
} from '../data/demoData.js';

export const STORAGE_KEYS = {
  leads: 'clientconnect_leads_v1',
  contacts: 'clientconnect_contacts_v1',
  tasks: 'clientconnect_tasks_v1',
  notes: 'clientconnect_notes_v1',
  session: 'clientconnect_demo_session_v1',
};

const AVATAR_COLORS = ['#2563EB', '#0EA5E9', '#06B6D4', '#0284C7', '#3B82F6', '#0891B2'];
const STAGES = ['New', 'Qualified', 'Proposal', 'Won', 'Lost'];
const SOURCES = ['Website', 'Referral', 'Cold Outreach', 'Event', 'Social'];
const MONTH_LABELS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

// In-memory fallback used only when browser Local Storage is unavailable or blocked.
const fallbackMemory = new Map();
let storageWarningShown = false;

function clone(data) {
  return JSON.parse(JSON.stringify(data));
}

function generateId(prefix) {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}-${Math.random().toString(36).slice(2, 10)}`;
}

function getStorage() {
  try {
    if (typeof globalThis !== 'undefined' && 'localStorage' in globalThis && globalThis.localStorage) {
      return globalThis.localStorage;
    }
  } catch {
    return null;
  }
  return null;
}

function safeReadRaw(key) {
  const storage = getStorage();
  if (storage) {
    try {
      return storage.getItem(key);
    } catch {
      return fallbackMemory.get(key) ?? null;
    }
  }
  return fallbackMemory.get(key) ?? null;
}

function safeWriteRaw(key, value) {
  const storage = getStorage();
  if (storage) {
    try {
      storage.setItem(key, value);
      fallbackMemory.set(key, value);
      return;
    } catch {
      if (!storageWarningShown) {
        storageWarningShown = true;
      }
      fallbackMemory.set(key, value);
      throw new Error(
        'Browser Local Storage is full or unavailable. Changes could not be saved permanently.'
      );
    }
  }
  fallbackMemory.set(key, value);
}

function safeRemoveRaw(key) {
  const storage = getStorage();
  if (storage) {
    try {
      storage.removeItem(key);
    } catch {
      // Ignore storage access errors when clearing session
    }
  }
  fallbackMemory.delete(key);
}

/**
 * Loads a collection from Local Storage.
 * Seeds the key with demonstration data ONLY when the key has never been initialized (null).
 * Never overwrites existing saved data — even if the user deleted every record ("[]").
 */
function readCollection(key, seedFactory) {
  const raw = safeReadRaw(key);
  if (raw === null) {
    const seeded = seedFactory();
    try {
      safeWriteRaw(key, JSON.stringify(seeded));
    } catch {
      fallbackMemory.set(key, JSON.stringify(seeded));
    }
    return seeded;
  }

  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed;
    }
  } catch {
    // Corrupted JSON fallback: re-seed safely so the UI remains usable.
  }

  const recovered = seedFactory();
  try {
    safeWriteRaw(key, JSON.stringify(recovered));
  } catch {
    fallbackMemory.set(key, JSON.stringify(recovered));
  }
  return recovered;
}

function writeCollection(key, items) {
  safeWriteRaw(key, JSON.stringify(items));
}

function makeInitials(name) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'CC';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function toIsoString(val) {
  if (typeof val === 'string' && val.trim()) {
    const parsed = new Date(val);
    if (!Number.isNaN(parsed.getTime())) return parsed.toISOString();
  }
  return new Date().toISOString();
}

function formatDueLabelFromDate(date) {
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function formatDisplayDate(date) {
  return {
    date: date.toLocaleDateString('en-US', {
      month: 'short',
      day: '2-digit',
      year: 'numeric',
    }),
    time: date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    }),
  };
}

function normalizeLead(raw) {
  const stage = STAGES.includes(raw.stage) ? raw.stage : 'New';
  const priority =
    raw.priority === 'High' || raw.priority === 'Low' || raw.priority === 'Medium'
      ? raw.priority
      : 'Medium';
  const source = SOURCES.includes(raw.source) ? raw.source : 'Website';

  return {
    id: String(raw.id || generateId('ld')),
    name: typeof raw.name === 'string' ? raw.name : '',
    initials: typeof raw.initials === 'string' && raw.initials ? raw.initials : makeInitials(raw.name || ''),
    avatarColor: typeof raw.avatarColor === 'string' && raw.avatarColor ? raw.avatarColor : '#0EA5E9',
    company: typeof raw.company === 'string' ? raw.company : '',
    email: typeof raw.email === 'string' ? raw.email : '',
    phone: typeof raw.phone === 'string' ? raw.phone : '',
    date: typeof raw.date === 'string' ? raw.date : '',
    time: typeof raw.time === 'string' ? raw.time : '',
    stage,
    priority,
    source,
    value: typeof raw.value === 'number' && Number.isFinite(raw.value) ? Math.max(0, raw.value) : 0,
    notes: typeof raw.notes === 'string' ? raw.notes : '',
    createdAt: toIsoString(raw.createdAt),
  };
}

function attachAssociatedLead(contact, leads) {
  const emailLower = contact.email ? contact.email.trim().toLowerCase() : '';
  const companyLower = contact.company ? contact.company.trim().toLowerCase() : '';
  const linkedLeadId = contact.leadId ? String(contact.leadId) : '';

  const matchedMap = new Map();
  let primaryLead;

  if (linkedLeadId) {
    const explicit = leads.find((l) => l.id === linkedLeadId);
    if (explicit) {
      primaryLead = explicit;
      matchedMap.set(explicit.id, explicit);
    }
  }

  for (const lead of leads) {
    const emailMatch = emailLower && lead.email.trim().toLowerCase() === emailLower;
    const companyMatch = companyLower && lead.company.trim().toLowerCase() === companyLower;
    if (emailMatch || companyMatch) {
      matchedMap.set(lead.id, lead);
      if (!primaryLead && emailMatch) {
        primaryLead = lead;
      }
    }
  }

  if (!primaryLead && matchedMap.size > 0) {
    primaryLead = matchedMap.values().next().value;
  }

  const matchedLeads = Array.from(matchedMap.values());
  const dealCount = matchedLeads.length;
  const totalValue = matchedLeads.reduce((sum, l) => sum + l.value, 0);

  const associatedLead = primaryLead
    ? {
        id: primaryLead.id,
        name: primaryLead.name,
        company: primaryLead.company,
        stage: primaryLead.stage,
        value: primaryLead.value,
      }
    : null;

  return {
    ...contact,
    role: contact.role?.trim() ? contact.role : 'Contact',
    notes: contact.notes ?? '',
    initials: contact.initials || makeInitials(contact.name || ''),
    leadId: linkedLeadId && leads.some((l) => l.id === linkedLeadId) ? linkedLeadId : undefined,
    dealCount,
    totalValue,
    associatedLead,
  };
}

function classifyTaskDue(completed, dueAtIso, dueDateLabel, now) {
  if (completed) {
    return { dueBucket: 'completed', isOverdue: false };
  }

  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const endOfToday = startOfToday + 24 * 60 * 60 * 1000 - 1;

  if (dueAtIso) {
    const parsed = new Date(dueAtIso);
    if (!Number.isNaN(parsed.getTime())) {
      const ts = parsed.getTime();
      if (ts < startOfToday) return { dueBucket: 'overdue', isOverdue: true };
      if (ts <= endOfToday) return { dueBucket: 'today', isOverdue: false };
      return { dueBucket: 'upcoming', isOverdue: false };
    }
  }

  const lower = dueDateLabel.toLowerCase();
  if (lower.includes('today')) return { dueBucket: 'today', isOverdue: false };
  if (lower.includes('overdue') || lower.includes('yesterday')) {
    return { dueBucket: 'overdue', isOverdue: true };
  }
  return { dueBucket: 'upcoming', isOverdue: false };
}

function normalizeAndEnrichTask(raw, leads, contacts) {
  const completed = Boolean(raw.completed) || raw.status === 'Completed';
  const status = completed
    ? 'Completed'
    : raw.status === 'In Progress'
      ? 'In Progress'
      : 'Pending';
  const priority =
    raw.priority === 'High' || raw.priority === 'Low' || raw.priority === 'Medium'
      ? raw.priority
      : 'Medium';

  const lead = raw.leadId ? leads.find((l) => l.id === raw.leadId) : undefined;
  const contact = raw.contactId ? contacts.find((c) => c.id === raw.contactId) : undefined;
  const dueDate = raw.dueDate?.trim() || (raw.dueAt ? formatDueLabelFromDate(new Date(raw.dueAt)) : 'TBD');
  const { dueBucket, isOverdue } = classifyTaskDue(completed, raw.dueAt, dueDate, new Date());

  const associatedLead = lead
    ? { id: lead.id, name: lead.name, company: lead.company, stage: lead.stage }
    : null;
  const associatedContact = contact
    ? { id: contact.id, name: contact.name, company: contact.company, role: contact.role }
    : null;

  return {
    ...raw,
    id: String(raw.id || generateId('tsk')),
    title: raw.title || '',
    description: raw.description ?? '',
    company: raw.company?.trim() || lead?.company || contact?.company || 'General',
    dueDate,
    dueAt: raw.dueAt || undefined,
    priority,
    status,
    completed,
    isOverdue,
    dueBucket,
    leadId: lead ? lead.id : undefined,
    contactId: contact ? contact.id : undefined,
    associatedLead,
    associatedContact,
    createdAt: toIsoString(raw.createdAt),
    updatedAt: raw.updatedAt ? toIsoString(raw.updatedAt) : undefined,
  };
}

function normalizeAndEnrichNote(raw, leads, contacts) {
  const lead = raw.leadId ? leads.find((l) => l.id === raw.leadId) : undefined;
  const contact = raw.contactId ? contacts.find((c) => c.id === raw.contactId) : undefined;

  const associatedLead = lead
    ? { id: lead.id, name: lead.name, company: lead.company, stage: lead.stage }
    : null;
  const associatedContact = contact
    ? { id: contact.id, name: contact.name, company: contact.company, role: contact.role }
    : null;

  return {
    ...raw,
    id: String(raw.id || generateId('nt')),
    title: raw.title || '',
    content: raw.content || '',
    company: raw.company?.trim() || lead?.company || contact?.company || 'General',
    author: raw.author?.trim() || DEMO_USER.name,
    leadId: lead ? lead.id : undefined,
    contactId: contact ? contact.id : undefined,
    associatedLead,
    associatedContact,
    createdAt: toIsoString(raw.createdAt),
    updatedAt: raw.updatedAt ? toIsoString(raw.updatedAt) : undefined,
  };
}

// ============================================================================
// Demo Authentication (Frontend-only — NOT production security)
// ============================================================================

export function getStoredDemoSession() {
  const raw = safeReadRaw(STORAGE_KEYS.session);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    if (parsed && parsed.user && typeof parsed.user.email === 'string') {
      return parsed.user;
    }
  } catch {
    safeRemoveRaw(STORAGE_KEYS.session);
  }
  return null;
}

export function loginWithDemoCredentials(email, password) {
  const normalizedEmail = email.trim().toLowerCase();
  if (
    normalizedEmail !== DEMO_CREDENTIALS.email.toLowerCase() ||
    password !== DEMO_CREDENTIALS.password
  ) {
    throw new Error(
      `Invalid demo credentials. Use ${DEMO_CREDENTIALS.email} / ${DEMO_CREDENTIALS.password} or click "Enter Demo Workspace".`
    );
  }
  return createDemoSession();
}

export function createDemoSession() {
  const user = clone(DEMO_USER);
  safeWriteRaw(
    STORAGE_KEYS.session,
    JSON.stringify({ user, loggedInAt: new Date().toISOString() })
  );
  // Ensure demo collections exist on first sign-in without overwriting existing edits.
  readRawLeads();
  readRawContacts();
  readRawTasks();
  readRawNotes();
  return user;
}

export function clearDemoSession() {
  safeRemoveRaw(STORAGE_KEYS.session);
}

// ============================================================================
// Raw Collection Helpers
// ============================================================================

function readRawLeads() {
  return readCollection(STORAGE_KEYS.leads, () => clone(DEMO_LEADS)).map(normalizeLead);
}

function readRawContacts() {
  return readCollection(STORAGE_KEYS.contacts, () => clone(DEMO_CONTACTS));
}

function readRawTasks() {
  return readCollection(STORAGE_KEYS.tasks, () => clone(DEMO_TASKS));
}

function readRawNotes() {
  return readCollection(STORAGE_KEYS.notes, () => clone(DEMO_NOTES));
}

export function resetAllDemoData() {
  writeCollection(STORAGE_KEYS.leads, clone(DEMO_LEADS));
  writeCollection(STORAGE_KEYS.contacts, clone(DEMO_CONTACTS));
  writeCollection(STORAGE_KEYS.tasks, clone(DEMO_TASKS));
  writeCollection(STORAGE_KEYS.notes, clone(DEMO_NOTES));
}

// ============================================================================
// Leads CRUD
// ============================================================================

export function listLeads(params) {
  let leads = readRawLeads().sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  if (params?.stage && params.stage !== 'All') {
    leads = leads.filter((l) => l.stage === params.stage);
  }
  if (params?.priority && params.priority !== 'All') {
    leads = leads.filter((l) => l.priority === params.priority);
  }
  if (params?.source && params.source !== 'All') {
    leads = leads.filter((l) => l.source === params.source);
  }
  const q = params?.q?.trim().toLowerCase();
  if (q) {
    leads = leads.filter(
      (l) =>
        l.name.toLowerCase().includes(q) ||
        l.company.toLowerCase().includes(q) ||
        l.email.toLowerCase().includes(q) ||
        l.phone.toLowerCase().includes(q)
    );
  }
  return leads;
}

export function createLead(input) {
  const leads = readRawLeads();
  const now = new Date();
  const { date, time } = formatDisplayDate(now);
  const newLead = normalizeLead({
    id: generateId('ld'),
    name: input.name.trim(),
    initials: makeInitials(input.name),
    avatarColor: AVATAR_COLORS[leads.length % AVATAR_COLORS.length],
    company: input.company.trim(),
    email: input.email.trim().toLowerCase(),
    phone: input.phone.trim(),
    date,
    time,
    stage: input.stage,
    priority: input.priority ?? 'Medium',
    source: input.source,
    value: Number(input.value) || 0,
    notes: input.notes?.trim() ?? '',
    createdAt: now.toISOString(),
  });
  leads.unshift(newLead);
  writeCollection(STORAGE_KEYS.leads, leads);
  return newLead;
}

export function updateLead(id, updates) {
  const leads = readRawLeads();
  const idx = leads.findIndex((l) => l.id === id);
  if (idx === -1) {
    throw new Error('Lead not found.');
  }
  const existing = leads[idx];
  const nextName = typeof updates.name === 'string' ? updates.name.trim() : existing.name;
  const updated = normalizeLead({
    ...existing,
    ...updates,
    name: nextName,
    initials: makeInitials(nextName),
    company: typeof updates.company === 'string' ? updates.company.trim() : existing.company,
    email: typeof updates.email === 'string' ? updates.email.trim().toLowerCase() : existing.email,
    phone: typeof updates.phone === 'string' ? updates.phone.trim() : existing.phone,
    notes: typeof updates.notes === 'string' ? updates.notes.trim() : existing.notes,
    value: typeof updates.value === 'number' && Number.isFinite(updates.value) ? updates.value : existing.value,
  });
  leads[idx] = updated;
  writeCollection(STORAGE_KEYS.leads, leads);
  return updated;
}

export function deleteLead(id) {
  const leads = readRawLeads();
  const filtered = leads.filter((l) => l.id !== id);
  if (filtered.length === leads.length) {
    throw new Error('Lead not found.');
  }
  writeCollection(STORAGE_KEYS.leads, filtered);

  // Cascade-clear dangling leadId references across contacts, tasks, and notes.
  const contacts = readRawContacts();
  if (contacts.some((c) => c.leadId === id)) {
    writeCollection(
      STORAGE_KEYS.contacts,
      contacts.map((c) => (c.leadId === id ? { ...c, leadId: undefined } : c))
    );
  }
  const tasks = readRawTasks();
  if (tasks.some((t) => t.leadId === id)) {
    writeCollection(
      STORAGE_KEYS.tasks,
      tasks.map((t) => (t.leadId === id ? { ...t, leadId: undefined } : t))
    );
  }
  const notes = readRawNotes();
  if (notes.some((n) => n.leadId === id)) {
    writeCollection(
      STORAGE_KEYS.notes,
      notes.map((n) => (n.leadId === id ? { ...n, leadId: undefined } : n))
    );
  }
}

// ============================================================================
// Contacts CRUD
// ============================================================================

export function listContacts(params) {
  const leads = readRawLeads();
  const enriched = readRawContacts()
    .map((c) => attachAssociatedLead(c, leads))
    .sort((a, b) => b.totalValue - a.totalValue);

  const companies = Array.from(new Set(enriched.map((c) => c.company).filter(Boolean))).sort();
  const roles = Array.from(new Set(enriched.map((c) => c.role).filter(Boolean))).sort();

  let filtered = enriched;
  if (params?.company && params.company !== 'All') {
    filtered = filtered.filter((c) => c.company === params.company);
  }
  if (params?.role && params.role !== 'All') {
    filtered = filtered.filter((c) => c.role === params.role);
  }
  if (params?.lead === 'linked') {
    filtered = filtered.filter((c) => Boolean(c.associatedLead));
  } else if (params?.lead === 'unlinked') {
    filtered = filtered.filter((c) => !c.associatedLead);
  }
  const q = params?.q?.trim().toLowerCase();
  if (q) {
    filtered = filtered.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.company.toLowerCase().includes(q) ||
        c.role.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q)
    );
  }

  return {
    contacts: filtered,
    companies,
    roles,
    total: enriched.length,
  };
}

export function createContact(input) {
  const leads = readRawLeads();
  const contacts = readRawContacts();
  const validLeadId =
    input.leadId && leads.some((l) => l.id === input.leadId) ? input.leadId : undefined;

  const newContact = {
    id: generateId('cnt'),
    name: input.name.trim(),
    email: input.email.trim().toLowerCase(),
    phone: input.phone?.trim() ?? '',
    company: input.company.trim(),
    role: input.role?.trim() || 'Contact',
    notes: input.notes?.trim() ?? '',
    leadId: validLeadId,
    initials: makeInitials(input.name),
    dealCount: 0,
    totalValue: 0,
    createdAt: new Date().toISOString(),
  };

  contacts.unshift(newContact);
  writeCollection(STORAGE_KEYS.contacts, contacts);
  return attachAssociatedLead(newContact, leads);
}

export function updateContact(id, updates) {
  const leads = readRawLeads();
  const contacts = readRawContacts();
  const idx = contacts.findIndex((c) => c.id === id);
  if (idx === -1) {
    throw new Error('Contact not found.');
  }
  const existing = contacts[idx];
  const nextName = typeof updates.name === 'string' ? updates.name.trim() : existing.name;
  let nextLeadId = existing.leadId;
  if (updates.leadId !== undefined) {
    nextLeadId =
      updates.leadId && leads.some((l) => l.id === updates.leadId) ? updates.leadId : undefined;
  }

  const updated = {
    ...existing,
    name: nextName,
    initials: makeInitials(nextName),
    email: typeof updates.email === 'string' ? updates.email.trim().toLowerCase() : existing.email,
    phone: typeof updates.phone === 'string' ? updates.phone.trim() : existing.phone,
    company: typeof updates.company === 'string' ? updates.company.trim() : existing.company,
    role: typeof updates.role === 'string' ? updates.role.trim() || 'Contact' : existing.role,
    notes: typeof updates.notes === 'string' ? updates.notes.trim() : existing.notes,
    leadId: nextLeadId,
  };
  contacts[idx] = updated;
  writeCollection(STORAGE_KEYS.contacts, contacts);
  return attachAssociatedLead(updated, leads);
}

export function deleteContact(id) {
  const contacts = readRawContacts();
  const filtered = contacts.filter((c) => c.id !== id);
  if (filtered.length === contacts.length) {
    throw new Error('Contact not found.');
  }
  writeCollection(STORAGE_KEYS.contacts, filtered);

  // Cascade-clear dangling contactId references across tasks and notes.
  const tasks = readRawTasks();
  if (tasks.some((t) => t.contactId === id)) {
    writeCollection(
      STORAGE_KEYS.tasks,
      tasks.map((t) => (t.contactId === id ? { ...t, contactId: undefined } : t))
    );
  }
  const notes = readRawNotes();
  if (notes.some((n) => n.contactId === id)) {
    writeCollection(
      STORAGE_KEYS.notes,
      notes.map((n) => (n.contactId === id ? { ...n, contactId: undefined } : n))
    );
  }
}

// ============================================================================
// Notes CRUD
// ============================================================================

export function listNotes(params) {
  const leads = readRawLeads();
  const contacts = readRawContacts();
  const enriched = readRawNotes()
    .map((n) => normalizeAndEnrichNote(n, leads, contacts))
    .sort((a, b) => (b.updatedAt ?? b.createdAt).localeCompare(a.updatedAt ?? a.createdAt));

  let filtered = enriched;
  if (params?.link === 'lead') {
    filtered = filtered.filter((n) => Boolean(n.associatedLead));
  } else if (params?.link === 'contact') {
    filtered = filtered.filter((n) => Boolean(n.associatedContact));
  } else if (params?.link === 'general') {
    filtered = filtered.filter((n) => !n.associatedLead && !n.associatedContact);
  }
  const q = params?.q?.trim().toLowerCase();
  if (q) {
    filtered = filtered.filter(
      (n) =>
        n.title.toLowerCase().includes(q) ||
        n.content.toLowerCase().includes(q) ||
        n.company.toLowerCase().includes(q) ||
        n.author.toLowerCase().includes(q)
    );
  }

  return { notes: filtered, total: enriched.length };
}

export function createNote(input) {
  const leads = readRawLeads();
  const contacts = readRawContacts();
  const notes = readRawNotes();
  const now = new Date().toISOString();
  const validLead = input.leadId ? leads.find((l) => l.id === input.leadId) : undefined;
  const validContact = input.contactId ? contacts.find((c) => c.id === input.contactId) : undefined;

  const newNote = {
    id: generateId('nt'),
    title: input.title.trim(),
    content: input.content.trim(),
    company: input.company?.trim() || validLead?.company || validContact?.company || 'General',
    author: getStoredDemoSession()?.name || DEMO_USER.name,
    leadId: validLead?.id,
    contactId: validContact?.id,
    createdAt: now,
    updatedAt: now,
  };
  notes.unshift(newNote);
  writeCollection(STORAGE_KEYS.notes, notes);
  return normalizeAndEnrichNote(newNote, leads, contacts);
}

export function updateNote(id, updates) {
  const leads = readRawLeads();
  const contacts = readRawContacts();
  const notes = readRawNotes();
  const idx = notes.findIndex((n) => n.id === id);
  if (idx === -1) {
    throw new Error('Note not found.');
  }
  const existing = notes[idx];
  const nextLeadId =
    updates.leadId !== undefined
      ? updates.leadId && leads.some((l) => l.id === updates.leadId)
        ? updates.leadId
        : undefined
      : existing.leadId;
  const nextContactId =
    updates.contactId !== undefined
      ? updates.contactId && contacts.some((c) => c.id === updates.contactId)
        ? updates.contactId
        : undefined
      : existing.contactId;

  const updated = {
    ...existing,
    title: typeof updates.title === 'string' ? updates.title.trim() : existing.title,
    content: typeof updates.content === 'string' ? updates.content.trim() : existing.content,
    company:
      typeof updates.company === 'string'
        ? updates.company.trim() || 'General'
        : existing.company,
    leadId: nextLeadId,
    contactId: nextContactId,
    updatedAt: new Date().toISOString(),
  };
  notes[idx] = updated;
  writeCollection(STORAGE_KEYS.notes, notes);
  return normalizeAndEnrichNote(updated, leads, contacts);
}

export function deleteNote(id) {
  const notes = readRawNotes();
  const filtered = notes.filter((n) => n.id !== id);
  if (filtered.length === notes.length) {
    throw new Error('Note not found.');
  }
  writeCollection(STORAGE_KEYS.notes, filtered);
}

// ============================================================================
// Tasks CRUD
// ============================================================================

const BUCKET_RANK = {
  overdue: 0,
  today: 1,
  upcoming: 2,
  completed: 3,
};

function sortTasks(tasks) {
  return [...tasks].sort((a, b) => {
    const rankDiff = BUCKET_RANK[a.dueBucket ?? 'upcoming'] - BUCKET_RANK[b.dueBucket ?? 'upcoming'];
    if (rankDiff !== 0) return rankDiff;
    if (a.dueAt && b.dueAt) return a.dueAt.localeCompare(b.dueAt);
    return b.createdAt.localeCompare(a.createdAt);
  });
}

export function listTasks(params) {
  const leads = readRawLeads();
  const contacts = readRawContacts();
  const enriched = sortTasks(
    readRawTasks().map((t) => normalizeAndEnrichTask(t, leads, contacts))
  );

  const counts = {
    total: enriched.length,
    overdue: enriched.filter((t) => !t.completed && t.dueBucket === 'overdue').length,
    upcoming: enriched.filter(
      (t) => !t.completed && (t.dueBucket === 'today' || t.dueBucket === 'upcoming')
    ).length,
    completed: enriched.filter((t) => t.completed).length,
  };

  let filtered = enriched;
  if (params?.status && params.status !== 'All') {
    filtered = filtered.filter((t) => t.status === params.status);
  }
  if (params?.priority && params.priority !== 'All') {
    filtered = filtered.filter((t) => t.priority === params.priority);
  }
  if (params?.due && params.due !== 'all') {
    filtered = filtered.filter((t) => t.dueBucket === params.due);
  }
  const q = params?.q?.trim().toLowerCase();
  if (q) {
    filtered = filtered.filter(
      (t) =>
        t.title.toLowerCase().includes(q) ||
        (t.description ?? '').toLowerCase().includes(q) ||
        t.company.toLowerCase().includes(q) ||
        (t.associatedLead?.name ?? '').toLowerCase().includes(q) ||
        (t.associatedContact?.name ?? '').toLowerCase().includes(q)
    );
  }

  return { tasks: filtered, total: enriched.length, counts };
}

export function createTask(input) {
  const leads = readRawLeads();
  const contacts = readRawContacts();
  const tasks = readRawTasks();
  const now = new Date().toISOString();
  const validLead = input.leadId ? leads.find((l) => l.id === input.leadId) : undefined;
  const validContact = input.contactId ? contacts.find((c) => c.id === input.contactId) : undefined;
  const status = input.status ?? 'Pending';
  const completed = status === 'Completed';

  let parsedDueAt;
  if (input.dueAt) {
    const d = new Date(input.dueAt);
    if (!Number.isNaN(d.getTime())) parsedDueAt = d.toISOString();
  }

  const newTask = {
    id: generateId('tsk'),
    title: input.title.trim(),
    description: input.description?.trim() ?? '',
    dueDate:
      input.dueDate?.trim() ||
      (parsedDueAt ? formatDueLabelFromDate(new Date(parsedDueAt)) : 'Upcoming'),
    dueAt: parsedDueAt,
    company: input.company?.trim() || validLead?.company || validContact?.company || 'General',
    priority: input.priority,
    status,
    completed,
    leadId: validLead?.id,
    contactId: validContact?.id,
    createdAt: now,
    updatedAt: now,
  };
  tasks.unshift(newTask);
  writeCollection(STORAGE_KEYS.tasks, tasks);
  return normalizeAndEnrichTask(newTask, leads, contacts);
}

export function updateTask(id, updates) {
  const leads = readRawLeads();
  const contacts = readRawContacts();
  const tasks = readRawTasks();
  const idx = tasks.findIndex((t) => t.id === id);
  if (idx === -1) {
    throw new Error('Task not found.');
  }
  const existing = tasks[idx];

  let status = existing.status ?? (existing.completed ? 'Completed' : 'Pending');
  let completed = Boolean(existing.completed);
  if (updates.status !== undefined) {
    status = updates.status;
    completed = updates.status === 'Completed';
  } else if (updates.completed !== undefined) {
    completed = Boolean(updates.completed);
    status = completed ? 'Completed' : 'Pending';
  }

  let dueAt = existing.dueAt;
  let dueDate =
    typeof updates.dueDate === 'string' && updates.dueDate.trim()
      ? updates.dueDate.trim()
      : existing.dueDate;
  if (updates.dueAt !== undefined) {
    if (updates.dueAt === null || updates.dueAt === '') {
      dueAt = undefined;
    } else {
      const parsed = new Date(updates.dueAt);
      if (!Number.isNaN(parsed.getTime())) {
        dueAt = parsed.toISOString();
        if (updates.dueDate === undefined) {
          dueDate = formatDueLabelFromDate(parsed);
        }
      }
    }
  }

  const nextLeadId =
    updates.leadId !== undefined
      ? updates.leadId && leads.some((l) => l.id === updates.leadId)
        ? updates.leadId
        : undefined
      : existing.leadId;
  const nextContactId =
    updates.contactId !== undefined
      ? updates.contactId && contacts.some((c) => c.id === updates.contactId)
        ? updates.contactId
        : undefined
      : existing.contactId;

  const updated = {
    ...existing,
    title: typeof updates.title === 'string' ? updates.title.trim() : existing.title,
    description:
      typeof updates.description === 'string' ? updates.description.trim() : existing.description,
    dueDate,
    dueAt,
    company:
      typeof updates.company === 'string'
        ? updates.company.trim() || 'General'
        : existing.company,
    priority: updates.priority ?? existing.priority,
    status,
    completed,
    leadId: nextLeadId,
    contactId: nextContactId,
    updatedAt: new Date().toISOString(),
  };
  tasks[idx] = updated;
  writeCollection(STORAGE_KEYS.tasks, tasks);
  return normalizeAndEnrichTask(updated, leads, contacts);
}

export function toggleTask(id) {
  const tasks = readRawTasks();
  const target = tasks.find((t) => t.id === id);
  if (!target) {
    throw new Error('Task not found.');
  }
  return updateTask(id, { completed: !target.completed });
}

export function deleteTask(id) {
  const tasks = readRawTasks();
  const filtered = tasks.filter((t) => t.id !== id);
  if (filtered.length === tasks.length) {
    throw new Error('Task not found.');
  }
  writeCollection(STORAGE_KEYS.tasks, filtered);
}

// ============================================================================
// Dashboard Analytics (Calculated directly from Local Storage data)
// ============================================================================

function getLeadTimestamp(lead) {
  if (lead.createdAt) {
    const parsed = new Date(lead.createdAt);
    if (!Number.isNaN(parsed.getTime())) return parsed;
  }
  if (lead.date) {
    const parsed = new Date(lead.date);
    if (!Number.isNaN(parsed.getTime())) return parsed;
  }
  return null;
}

function getDateRangeBounds(rangeKey, now) {
  const end = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);

  if (rangeKey === 'Last 30 Days') {
    const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 29, 0, 0, 0, 0);
    const prevEnd = new Date(start.getTime() - 1);
    const prevStart = new Date(
      prevEnd.getFullYear(),
      prevEnd.getMonth(),
      prevEnd.getDate() - 29,
      0,
      0,
      0,
      0
    );
    return { start, end, prevStart, prevEnd };
  }

  if (rangeKey === 'This Quarter') {
    const qStartMonth = Math.floor(now.getMonth() / 3) * 3;
    const start = new Date(now.getFullYear(), qStartMonth, 1, 0, 0, 0, 0);
    const prevStart = new Date(now.getFullYear(), qStartMonth - 3, 1, 0, 0, 0, 0);
    const prevEnd = new Date(start.getTime() - 1);
    return { start, end, prevStart, prevEnd };
  }

  if (rangeKey === 'This Year') {
    const start = new Date(now.getFullYear(), 0, 1, 0, 0, 0, 0);
    const prevStart = new Date(now.getFullYear() - 1, 0, 1, 0, 0, 0, 0);
    const prevEnd = new Date(start.getTime() - 1);
    return { start, end, prevStart, prevEnd };
  }

  const start = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0, 0);
  const prevStart = new Date(now.getFullYear(), now.getMonth() - 1, 1, 0, 0, 0, 0);
  const prevEnd = new Date(start.getTime() - 1);
  return { start, end, prevStart, prevEnd };
}

function isInRange(date, start, end) {
  if (!date) return false;
  const ts = date.getTime();
  return ts >= start.getTime() && ts <= end.getTime();
}

function buildEngagementSeries(leads, now) {
  const currentYear = now.getFullYear();
  const monthlyCounts = Array(12).fill(0);
  const startYear = currentYear - 5;
  const annualCounts = new Map();
  for (let y = startYear; y <= currentYear; y++) {
    annualCounts.set(y, 0);
  }

  for (const lead of leads) {
    const ts = getLeadTimestamp(lead);
    if (!ts) continue;
    const year = ts.getFullYear();
    if (year === currentYear) {
      monthlyCounts[ts.getMonth()] += 1;
    }
    if (annualCounts.has(year)) {
      annualCounts.set(year, (annualCounts.get(year) ?? 0) + 1);
    }
  }

  return {
    monthly: MONTH_LABELS.map((label, idx) => ({ label, value: monthlyCounts[idx] })),
    annual: Array.from(annualCounts.entries()).map(([year, value]) => ({
      label: String(year),
      value,
    })),
  };
}

function buildRevenueTrend(rangeKey, wonDeals, now) {
  if (rangeKey === 'Last 30 Days') {
    const buckets = [];
    for (let i = 5; i >= 0; i--) {
      const bStart = new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate() - (i * 5 + 4),
        0,
        0,
        0,
        0
      );
      const bEnd = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i * 5, 23, 59, 59, 999);
      const label = bStart.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      buckets.push({ label, start: bStart.getTime(), end: bEnd.getTime(), value: 0 });
    }
    for (const deal of wonDeals) {
      const ts = getLeadTimestamp(deal)?.getTime();
      if (ts === undefined) continue;
      const bucket = buckets.find((b) => ts >= b.start && ts <= b.end);
      if (bucket) bucket.value += deal.value;
    }
    return buckets.map(({ label, value }) => ({ label, value }));
  }

  if (rangeKey === 'This Quarter') {
    const qStartMonth = Math.floor(now.getMonth() / 3) * 3;
    const buckets = [0, 1, 2].map((offset) => ({
      month: qStartMonth + offset,
      label: MONTH_LABELS[qStartMonth + offset],
      value: 0,
    }));
    for (const deal of wonDeals) {
      const ts = getLeadTimestamp(deal);
      if (!ts || ts.getFullYear() !== now.getFullYear()) continue;
      const bucket = buckets.find((b) => b.month === ts.getMonth());
      if (bucket) bucket.value += deal.value;
    }
    return buckets.map(({ label, value }) => ({ label, value }));
  }

  if (rangeKey === 'This Year') {
    const values = Array(12).fill(0);
    for (const deal of wonDeals) {
      const ts = getLeadTimestamp(deal);
      if (!ts || ts.getFullYear() !== now.getFullYear()) continue;
      values[ts.getMonth()] += deal.value;
    }
    return MONTH_LABELS.map((label, idx) => ({ label, value: values[idx] }));
  }

  const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const weekCount = Math.ceil(daysInMonth / 7);
  const values = Array(weekCount).fill(0);
  for (const deal of wonDeals) {
    const ts = getLeadTimestamp(deal);
    if (!ts || ts.getFullYear() !== now.getFullYear() || ts.getMonth() !== now.getMonth()) continue;
    const weekIdx = Math.min(weekCount - 1, Math.floor((ts.getDate() - 1) / 7));
    values[weekIdx] += deal.value;
  }
  return values.map((value, idx) => ({ label: `W${idx + 1}`, value }));
}

export function getDashboardSnapshot(rangeKey) {
  const leads = listLeads();
  const { contacts } = listContacts();
  const { tasks } = listTasks();
  const { notes } = listNotes();

  const now = new Date();
  const { start, end, prevStart, prevEnd } = getDateRangeBounds(rangeKey, now);

  const rangeLeads = leads.filter((l) => isInRange(getLeadTimestamp(l), start, end));
  const prevRangeLeads = leads.filter((l) => isInRange(getLeadTimestamp(l), prevStart, prevEnd));

  const openDeals = rangeLeads.filter((l) => ['New', 'Qualified', 'Proposal'].includes(l.stage));
  const wonDeals = rangeLeads.filter((l) => l.stage === 'Won');
  const lostDeals = rangeLeads.filter((l) => l.stage === 'Lost');

  const totalPipelineValue = rangeLeads
    .filter((l) => l.stage !== 'Lost')
    .reduce((sum, l) => sum + l.value, 0);
  const totalAllStagesValue = rangeLeads.reduce((sum, l) => sum + l.value, 0);

  const wonRevenue = wonDeals.reduce((sum, l) => sum + l.value, 0);
  const closedCount = wonDeals.length + lostDeals.length;
  const winRate = closedCount > 0 ? Math.round((wonDeals.length / closedCount) * 100) : 0;

  const prevWonCount = prevRangeLeads.filter((l) => l.stage === 'Won').length;
  const prevLostCount = prevRangeLeads.filter((l) => l.stage === 'Lost').length;
  const prevClosedCount = prevWonCount + prevLostCount;
  const winRateDeltaPct =
    closedCount > 0 && prevClosedCount > 0
      ? winRate - Math.round((prevWonCount / prevClosedCount) * 100)
      : null;

  const weekEnd = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
  const weekStart = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 6, 0, 0, 0, 0);
  const prevWeekEnd = new Date(weekStart.getTime() - 1);
  const prevWeekStart = new Date(
    prevWeekEnd.getFullYear(),
    prevWeekEnd.getMonth(),
    prevWeekEnd.getDate() - 6,
    0,
    0,
    0,
    0
  );

  const weeklyRevenue = leads
    .filter((l) => l.stage === 'Won' && isInRange(getLeadTimestamp(l), weekStart, weekEnd))
    .reduce((sum, l) => sum + l.value, 0);
  const previousWeeklyRevenue = leads
    .filter((l) => l.stage === 'Won' && isInRange(getLeadTimestamp(l), prevWeekStart, prevWeekEnd))
    .reduce((sum, l) => sum + l.value, 0);
  const weeklyGrowthPct =
    previousWeeklyRevenue > 0
      ? Math.round(((weeklyRevenue - previousWeeklyRevenue) / previousWeeklyRevenue) * 1000) / 10
      : null;

  const stageSummary = STAGES.map((stage) => {
    const items = rangeLeads.filter((l) => l.stage === stage);
    const value = items.reduce((sum, l) => sum + l.value, 0);
    const valuePercentage =
      totalAllStagesValue > 0 ? Math.round((value / totalAllStagesValue) * 100) : 0;
    const countPercentage =
      rangeLeads.length > 0 ? Math.round((items.length / rangeLeads.length) * 100) : 0;
    return {
      stage,
      count: items.length,
      value,
      percentage: valuePercentage,
      valuePercentage,
      countPercentage,
    };
  });

  const sourceSummary = SOURCES.map((source) => {
    const count = rangeLeads.filter((l) => l.source === source).length;
    return {
      source,
      count,
      percentage: rangeLeads.length > 0 ? Math.round((count / rangeLeads.length) * 100) : 0,
    };
  });

  const topOpenDeals = [...openDeals]
    .sort((a, b) => b.value - a.value)
    .slice(0, 5)
    .map((deal, index) => ({
      id: deal.id,
      rank: index + 1,
      name: deal.name,
      company: deal.company,
      value: deal.value,
      stage: deal.stage,
    }));

  const engagement = buildEngagementSeries(leads, now);
  const revenueTrend = buildRevenueTrend(rangeKey, wonDeals, now);
  const sortedTopContacts = [...contacts].sort((a, b) => b.totalValue - a.totalValue);

  return {
    dataSource: 'local',
    range: rangeKey,
    kpis: {
      pipelineGoalValue: totalPipelineValue,
      pipelineGoalTarget: Math.max(900000, totalPipelineValue),
      weeklyRevenue,
      weeklyGrowthPct,
      winRate,
      winRateDeltaPct,
      totalLeads: rangeLeads.length,
      openTasks: tasks.filter((t) => !t.completed).length,
      wonRevenue,
      wonRevenueTarget: Math.max(350000, wonRevenue),
    },
    engagement,
    revenueTrend,
    stageSummary,
    sourceSummary,
    recentLeads: rangeLeads.slice(0, 7),
    allLeads: leads,
    topContacts: sortedTopContacts.slice(0, 5),
    allContacts: contacts,
    upcomingTasks: tasks.filter((t) => !t.completed).slice(0, 6),
    allTasks: tasks,
    notes,
    topOpenDeals,
  };
}

// ============================================================================
// Rule-Based Demo Pipeline Analysis (No external AI API calls)
// ============================================================================

function formatUsd(amount) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function buildDemoPipelineInsights(range) {
  const snapshot = getDashboardSnapshot(range);
  const leads = snapshot.allLeads;
  const openDeals = leads.filter((l) => ['New', 'Qualified', 'Proposal'].includes(l.stage));
  const proposalDeals = leads.filter((l) => l.stage === 'Proposal');
  const wonDeals = leads.filter((l) => l.stage === 'Won');
  const lostDeals = leads.filter((l) => l.stage === 'Lost');
  const highPriorityOpen = openDeals.filter((l) => l.priority === 'High');
  const overdueTasks = snapshot.allTasks.filter((t) => !t.completed && t.dueBucket === 'overdue');

  const openValue = openDeals.reduce((sum, l) => sum + l.value, 0);
  const proposalValue = proposalDeals.reduce((sum, l) => sum + l.value, 0);
  const weightedForecast = Math.round(
    openDeals.reduce((sum, l) => {
      const weight = l.stage === 'Proposal' ? 0.65 : l.stage === 'Qualified' ? 0.35 : 0.15;
      return sum + l.value * weight;
    }, 0)
  );

  const summary =
    leads.length === 0
      ? `No leads are stored locally yet for ${range.toLowerCase()}. Add leads to generate a rule-based pipeline summary.`
      : `${range}: ${openDeals.length} open ${openDeals.length === 1 ? 'deal' : 'deals'} totaling ${formatUsd(openValue)}, with ${wonDeals.length} won (${formatUsd(snapshot.kpis.wonRevenue)}) and a ${snapshot.kpis.winRate}% closed-deal win rate.`;

  const forecastNote =
    openDeals.length === 0
      ? 'Weighted demo forecast is $0 because there are no active open opportunities.'
      : `Stage-weighted demo forecast (New 15%, Qualified 35%, Proposal 65%): ${formatUsd(weightedForecast)} across open deals. ${proposalDeals.length} deal(s) in Proposal represent ${formatUsd(proposalValue)}.`;

  const risks = [];
  if (highPriorityOpen.length > 0) {
    risks.push(
      `${highPriorityOpen.length} high-priority open ${highPriorityOpen.length === 1 ? 'deal requires' : 'deals require'} close follow-up (${highPriorityOpen.slice(0, 2).map((d) => d.company).join(', ')}).`
    );
  }
  if (overdueTasks.length > 0) {
    risks.push(
      `${overdueTasks.length} overdue follow-up ${overdueTasks.length === 1 ? 'task needs' : 'tasks need'} attention.`
    );
  }
  if (lostDeals.length > 0 && wonDeals.length > 0 && lostDeals.length >= wonDeals.length) {
    risks.push(`Lost deals (${lostDeals.length}) match or exceed won deals (${wonDeals.length}).`);
  }
  if (leads.filter((l) => l.stage === 'New').length >= 3) {
    risks.push('Multiple leads remain in the New stage awaiting qualification.');
  }
  if (risks.length === 0 && leads.length > 0) {
    risks.push('No immediate rule-based bottlenecks detected in your current local dataset.');
  }

  const actions = [];
  const topOpen = snapshot.topOpenDeals[0];
  if (topOpen) {
    actions.push(
      `Prioritize ${topOpen.company} (${formatUsd(topOpen.value)}, ${topOpen.stage}) as your largest active opportunity.`
    );
  }
  if (proposalDeals.length > 0) {
    actions.push(
      `Confirm decision timelines and legal review steps for ${proposalDeals.length} Proposal-stage ${proposalDeals.length === 1 ? 'deal' : 'deals'}.`
    );
  }
  if (snapshot.kpis.openTasks > 0) {
    actions.push(`Complete the next scheduled follow-up from your ${snapshot.kpis.openTasks} open task(s).`);
  }
  if (actions.length === 0) {
    actions.push('Add a new lead or follow-up task to start building your local pipeline.');
  }

  return {
    insights: {
      summary,
      forecastNote,
      risks,
      actions,
      isRuleBasedDemo: true,
    },
    generatedAt: new Date().toISOString(),
  };
}
