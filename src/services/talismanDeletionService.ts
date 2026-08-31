import { Platform } from 'react-native';

import { talismanRepository } from '../repositories';
import type { TalismanRecord } from '../utils/serialization';

type TalismanDeletionDependencies = {
  getTalismanById: (id: string) => Promise<TalismanRecord | null>;
  deleteTalisman: (id: string) => Promise<boolean>;
  deleteInternalImage: (uri: string) => Promise<void>;
};

async function deleteInternalTalismanImage(uri: string): Promise<void> {
  if (Platform.OS === 'web') return;

  const { Directory, File, Paths } = await import('expo-file-system');
  const talismanDirectory = new Directory(Paths.document, 'talismans');
  const imageFile = new File(uri);

  if (imageFile.parentDirectory.uri !== talismanDirectory.uri) {
    throw new Error('Refusing to delete a file outside the internal talisman directory');
  }
  if (imageFile.exists) imageFile.delete();
}

const defaultDependencies: TalismanDeletionDependencies = {
  getTalismanById: (id) => talismanRepository.getTalismanById(id),
  deleteTalisman: (id) => talismanRepository.deleteTalisman(id),
  deleteInternalImage: deleteInternalTalismanImage,
};

export async function deleteTalismanAndInternalImage(
  id: string,
  dependencies: TalismanDeletionDependencies = defaultDependencies,
): Promise<boolean> {
  const talisman = await dependencies.getTalismanById(id);
  if (!talisman) return false;

  const deleted = await dependencies.deleteTalisman(id);
  if (!deleted) return false;

  try {
    await dependencies.deleteInternalImage(talisman.imageUri);
  } catch (reason) {
    console.warn('[TalismanDeletion] internal-image-delete', reason, {
      id: talisman.id,
      imageUri: talisman.imageUri,
    });
  }

  return true;
}

export type TalismanBatchDeletionResult = {
  deletedIds: string[];
  failedIds: string[];
};

export async function deleteTalismansAndInternalImages(
  ids: readonly string[],
  dependencies: TalismanDeletionDependencies = defaultDependencies,
): Promise<TalismanBatchDeletionResult> {
  const uniqueIds = [...new Set(ids.filter((id) => typeof id === 'string' && id.trim().length > 0))];
  const result: TalismanBatchDeletionResult = { deletedIds: [], failedIds: [] };

  // AsyncStorage deletions are intentionally sequential so read-modify-write
  // operations cannot overwrite one another and restore an earlier record.
  for (const id of uniqueIds) {
    try {
      const deleted = await deleteTalismanAndInternalImage(id, dependencies);
      (deleted ? result.deletedIds : result.failedIds).push(id);
    } catch (reason) {
      console.error('[TalismanDeletion] batch-record-delete', reason, { id });
      result.failedIds.push(id);
    }
  }

  return result;
}
