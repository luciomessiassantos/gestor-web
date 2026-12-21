import { createClient } from "@supabase/supabase-js";

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
);

const DEFAULT_BUCKET = "products";

export const filesService = {
  /**
   * Converte os paths retornados pelo Dropzone em URLs públicas prontas para salvar no Drizzle
   */
  getPublicUrls(paths: string[], bucket = DEFAULT_BUCKET): string[] {
    return paths.map((path) => {
      const { data } = supabaseAdmin.storage.from(bucket).getPublicUrl(path);
      return data.publicUrl;
    });
  },

  /**
   * Upload server-side (útil para imports, scripts ou processamento no backend)
   */
  async uploadFile(
    file: File | Buffer,
    destinationPath: string,
    contentType: string,
    bucket = DEFAULT_BUCKET
  ): Promise<{ path: string; publicUrl: string }> {
    const { data, error } = await supabaseAdmin.storage
      .from(bucket)
      .upload(destinationPath, file, {
        contentType,
        upsert: false,
      });

    if (error) {
      throw new Error(`Erro no upload para o Storage: ${error.message}`);
    }

    const { data: urlData } = supabaseAdmin.storage
      .from(bucket)
      .getPublicUrl(data.path);

    return {
      path: data.path,
      publicUrl: urlData.publicUrl,
    };
  },

  /**
   * Remove imagens do bucket a partir das URLs salvas no banco (evita arquivos órfãos)
   */
  async deleteByPublicUrls(
    publicUrls: string[],
    bucket = DEFAULT_BUCKET
  ): Promise<void> {
    if (publicUrls.length === 0) return;

    const marker = `/storage/v1/object/public/${bucket}/`;
    const paths = publicUrls
      .map((url) => {
        const index = url.indexOf(marker);
        return index !== -1 ? url.slice(index + marker.length) : null;
      })
      .filter((path): path is string => Boolean(path));

    if (paths.length === 0) return;

    const { error } = await supabaseAdmin.storage.from(bucket).remove(paths);

    if (error) {
      throw new Error(`Erro ao remover arquivos do Storage: ${error.message}`);
    }
  },
};