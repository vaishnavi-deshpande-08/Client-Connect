import {
  buildDemoPipelineInsights,
  clearDemoSession,
  createContact,
  createDemoSession,
  createLead,
  createNote,
  createTask,
  deleteContact,
  deleteLead,
  deleteNote,
  deleteTask,
  getDashboardSnapshot,
  getStoredDemoSession,
  listContacts,
  listLeads,
  listNotes,
  listTasks,
  loginWithDemoCredentials,
  resetAllDemoData,
  toggleTask,
  updateContact,
  updateLead,
  updateNote,
  updateTask,
} from './localStore.js';

export { DEMO_CREDENTIALS } from '../data/demoData.js';

// ============================================================================
// Frontend-Only Demo Auth Facade (Local Storage — NOT real security)
// ============================================================================

export function restoreDemoSession() {
  return getStoredDemoSession();
}

export async function loginUser(payload) {
  const user = loginWithDemoCredentials(payload.email, payload.password);
  return { user };
}

export async function loginDemoUser() {
  const user = createDemoSession();
  return { user };
}

export async function logoutUser() {
  clearDemoSession();
}

export async function resetDemoWorkspace() {
  resetAllDemoData();
}

// ============================================================================
// Dashboard & Rule-Based Demo Insights
// ============================================================================

export async function fetchDashboard(range) {
  return getDashboardSnapshot(range);
}

export async function analyzePipelineDemo(range) {
  return buildDemoPipelineInsights(range);
}

// ============================================================================
// Leads
// ============================================================================

export async function fetchLeads(params) {
  return {
    leads: listLeads(params),
    dataSource: 'local',
  };
}

export async function submitNewLead(payload) {
  return createLead(payload);
}

export async function updateLeadRecord(id, payload) {
  return updateLead(id, payload);
}

export async function deleteLeadRecord(id) {
  deleteLead(id);
}

// ============================================================================
// Contacts
// ============================================================================

export async function fetchContacts(params) {
  const result = listContacts(params);
  return {
    ...result,
    dataSource: 'local',
  };
}

export async function submitNewContact(payload) {
  return createContact(payload);
}

export async function updateContactRecord(id, payload) {
  return updateContact(id, payload);
}

export async function deleteContactRecord(id) {
  deleteContact(id);
}

// ============================================================================
// Notes
// ============================================================================

export async function fetchNotes(params) {
  const result = listNotes(params);
  return {
    ...result,
    dataSource: 'local',
  };
}

export async function submitNewNote(payload) {
  return createNote(payload);
}

export async function updateNoteRecord(id, payload) {
  return updateNote(id, payload);
}

export async function deleteNoteRecord(id) {
  deleteNote(id);
}

// ============================================================================
// Tasks
// ============================================================================

export async function fetchTasks(params) {
  const result = listTasks(params);
  return {
    ...result,
    dataSource: 'local',
  };
}

export async function submitNewTask(payload) {
  return createTask(payload);
}

export async function updateTaskRecord(id, payload) {
  return updateTask(id, payload);
}

export async function deleteTaskRecord(id) {
  deleteTask(id);
}

export async function toggleTaskComplete(id) {
  return toggleTask(id);
}

// ============================================================================
// Formatting Helper
// ============================================================================

export function formatCurrency(value, compact = false) {
  if (compact && Math.abs(value) >= 1000) {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      notation: 'compact',
      maximumFractionDigits: 1,
    }).format(value);
  }
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(value);
}
