import { mkdir, open, rename, unlink } from "node:fs/promises";
import { join, resolve } from "node:path";
import { randomUUID } from "node:crypto";
import { spawn } from "node:child_process";

const kind = process.argv[2];
const root = resolve(process.env.BOSSA_BACKUP_DIR || "backups");
const stamp = new Date().toISOString().replace(/[:.]/g, "-") + "-" + randomUUID().slice(0, 8);

function run(command, args, stdout = "ignore") {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, { stdio: ["ignore", stdout, "pipe"], windowsHide: true });
    child.stderr.resume();
    child.once("error", () => reject(new Error(`No se pudo ejecutar ${command}.`)));
    child.once("close", (code) => code === 0 ? resolve() : reject(new Error(`${command} terminó con error.`)));
  });
}

async function main() {
  if (kind !== "database" && kind !== "photos") throw new Error("Elegí database o photos.");
  if (kind === "database" && !process.env.BOSSA_BACKUP_DATABASE_URL) throw new Error("Falta BOSSA_BACKUP_DATABASE_URL.");
  if (kind === "photos" && !process.env.BOSSA_BACKUP_R2_SOURCE) throw new Error("Falta BOSSA_BACKUP_R2_SOURCE.");
  await mkdir(root, { recursive: true });
  if (kind === "photos") {
    const destination = join(root, `photos-${stamp}`);
    await run("rclone", ["copy", process.env.BOSSA_BACKUP_R2_SOURCE, destination, "--immutable"]);
    await run("rclone", ["check", process.env.BOSSA_BACKUP_R2_SOURCE, destination, "--one-way"]);
    console.log(`Copia de fotografías terminada: ${destination}`);
    return;
  }
  const destination = join(root, `database-${stamp}.dump`);
  const partial = destination + ".partial";
  const file = await open(partial, "wx");
  try {
    try {
      await run("pg_dump", ["--format=custom", "--dbname", process.env.BOSSA_BACKUP_DATABASE_URL], file.fd);
    } finally {
      await file.close();
    }
    await run("pg_restore", ["--list", partial]);
    await rename(partial, destination);
    console.log(`Copia de base verificada: ${destination}`);
  } catch (error) {
    await unlink(partial).catch(() => {});
    throw error;
  }
}

main().catch((error) => { console.error(error.message); process.exitCode = 1; });
