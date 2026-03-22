import { supabase } from './supabase';

const BUCKET_NAME = 'family-archive';

/**
 * Uploads an image Blob to Supabase Storage and returns its public URL.
 * @param blob The image Blob to upload
 * @param folder The folder to store the image in (e.g. 'profiles', 'gallery')
 * @returns The public URL of the uploaded image
 */
export async function uploadImage(blob: Blob, folder: string = 'general'): Promise<string> {
  const fileName = `${folder}/${Date.now()}-${Math.random().toString(36).substring(2, 11)}.webp`;

  const { error: uploadError } = await supabase.storage
    .from(BUCKET_NAME)
    .upload(fileName, blob, {
      contentType: 'image/webp',
      cacheControl: '3600',
      upsert: false
    });

  if (uploadError) {
    throw new Error(`Failed to upload image: ${uploadError.message}`);
  }

  const { data: { publicUrl } } = supabase.storage
    .from(BUCKET_NAME)
    .getPublicUrl(fileName);

  return publicUrl;
}
