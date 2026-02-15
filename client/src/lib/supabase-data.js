import { supabase } from './supabase';

// ===== Sessions =====

export async function getSessions() {
  const { data, error } = await supabase
    .from('saved_sessions')
    .select('*')
    .order('updated_at', { ascending: false });
  if (error) throw error;
  return data;
}

export async function createSession(name, fileNames) {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not authenticated');

  const { data, error } = await supabase
    .from('saved_sessions')
    .insert({ user_id: user.id, name, file_names: fileNames })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteSession(sessionId) {
  const { error } = await supabase
    .from('saved_sessions')
    .delete()
    .eq('id', sessionId);
  if (error) throw error;
}

// ===== Transactions =====

export async function saveTransactions(sessionId, transactions) {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not authenticated');

  const rows = transactions.map((t, i) => ({
    session_id: sessionId,
    user_id: user.id,
    transaction_index: i,
    date: t.date || '',
    description: t.description,
    amount: t.amount,
    type: t.type,
    category: t.category,
    original_category: t.originalCategory || t.category,
    file_name: t._fileName || null,
  }));

  const { error } = await supabase
    .from('transactions')
    .insert(rows);
  if (error) throw error;
}

export async function getTransactions(sessionId) {
  const { data, error } = await supabase
    .from('transactions')
    .select('*')
    .eq('session_id', sessionId)
    .order('transaction_index', { ascending: true });
  if (error) throw error;

  return data.map((row) => ({
    id: row.transaction_index + 1,
    date: row.date,
    description: row.description,
    amount: parseFloat(row.amount),
    type: row.type,
    category: row.category,
    originalCategory: row.original_category,
    _fileName: row.file_name,
  }));
}

// ===== Save full session (session + transactions) =====

export async function saveFullSession(name, transactions, uploadedFiles) {
  const fileNames = uploadedFiles.map((f) => f.name);
  const session = await createSession(name, fileNames);
  await saveTransactions(session.id, transactions);
  return session;
}

export async function loadFullSession(sessionId) {
  const transactions = await getTransactions(sessionId);
  return transactions;
}
