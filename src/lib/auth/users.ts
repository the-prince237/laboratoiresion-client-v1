import { ObjectId } from 'mongodb';
import { getCollection } from '@/lib/db/collections';
import type { AdminRole, AdminUserDoc } from '@/lib/db/types';
import { hashPassword } from './password';

export type AdminUserView = {
  id: string;
  email: string;
  name: string;
  role: AdminRole;
  isActive: boolean;
  createdAt: string;
  lastLoginAt: string | null;
};

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function toUserView(doc: AdminUserDoc): AdminUserView {
  return {
    id: doc._id!.toHexString(),
    email: doc.email,
    name: doc.name,
    role: doc.role,
    isActive: doc.isActive,
    createdAt: doc.createdAt.toISOString(),
    lastLoginAt: doc.lastLoginAt ? doc.lastLoginAt.toISOString() : null,
  };
}

export async function findUserByEmail(email: string): Promise<AdminUserDoc | null> {
  const users = await getCollection('users');
  return users.findOne({ email: normalizeEmail(email) });
}

export async function findUserById(id: string): Promise<AdminUserDoc | null> {
  if (!ObjectId.isValid(id)) return null;
  const users = await getCollection('users');
  return users.findOne({ _id: new ObjectId(id) });
}

export async function listUsers(): Promise<AdminUserView[]> {
  const users = await getCollection('users');
  const docs = await users.find({}).sort({ createdAt: 1 }).toArray();
  return docs.map(toUserView);
}

export async function countUsers(): Promise<number> {
  const users = await getCollection('users');
  return users.countDocuments();
}

export async function createUser(input: {
  email: string;
  name: string;
  password: string;
  role: AdminRole;
}): Promise<AdminUserView> {
  const users = await getCollection('users');
  const email = normalizeEmail(input.email);

  const existing = await users.findOne({ email });
  if (existing) {
    throw new Error('Un compte existe déjà avec cette adresse e-mail.');
  }

  const now = new Date();
  const doc: AdminUserDoc = {
    email,
    name: input.name.trim() || email,
    passwordHash: await hashPassword(input.password),
    role: input.role,
    isActive: true,
    lastLoginAt: null,
    createdAt: now,
    updatedAt: now,
  };

  const result = await users.insertOne(doc);
  return toUserView({ ...doc, _id: result.insertedId });
}

export async function updateUser(
  id: string,
  changes: { name?: string; role?: AdminRole; isActive?: boolean; password?: string },
): Promise<void> {
  if (!ObjectId.isValid(id)) throw new Error('Identifiant utilisateur invalide.');
  const users = await getCollection('users');

  const update: Partial<AdminUserDoc> = { updatedAt: new Date() };
  if (changes.name !== undefined) update.name = changes.name.trim();
  if (changes.role !== undefined) update.role = changes.role;
  if (changes.isActive !== undefined) update.isActive = changes.isActive;
  if (changes.password) update.passwordHash = await hashPassword(changes.password);

  await users.updateOne({ _id: new ObjectId(id) }, { $set: update });
}

export async function deleteUser(id: string): Promise<void> {
  if (!ObjectId.isValid(id)) throw new Error('Identifiant utilisateur invalide.');
  const users = await getCollection('users');
  await users.deleteOne({ _id: new ObjectId(id) });
}

export async function markLogin(id: ObjectId): Promise<void> {
  const users = await getCollection('users');
  await users.updateOne({ _id: id }, { $set: { lastLoginAt: new Date() } });
}
