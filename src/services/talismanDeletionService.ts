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
