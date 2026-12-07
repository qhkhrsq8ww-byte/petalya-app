import { readFile } from 'node:fs/promises'
import { extname, join } from 'node:path'
import { NextResponse } from 'next/server'

export const runtime = 'nodejs'

const assetDirectory = join(
  process.cwd(),
  'recovery',
  'figma-make-export-2026-12-07',
  'public',
  'assets',
)

const contentTypes: Record<string, string> = {
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
}

type RouteContext = {
  params: Promise<{ file: string }>
}

export async function GET(_request: Request, { params }: RouteContext) {
  const { file } = await params

  // The Figma export stores its public artwork as flat, named files.
  // Reject path separators and unsupported extensions before touching disk.
  if (!/^[a-z0-9][a-z0-9._-]*\.(?:png|webp|jpg)$/i.test(file)) {
    return new NextResponse(null, { status: 404 })
  }

  const contentType = contentTypes[extname(file).toLowerCase()]
  if (!contentType) return new NextResponse(null, { status: 404 })

  try {
    const bytes = await readFile(join(assetDirectory, file))
    return new NextResponse(new Uint8Array(bytes), {
      headers: {
        'Content-Type': contentType,
        'Cache-Control': 'public, max-age=31536000, immutable',
      },
    })
  } catch {
    return new NextResponse(null, { status: 404 })
  }
}
