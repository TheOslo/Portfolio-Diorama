import { spawnSync } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'
import { parts } from '../src/world.ts'

mkdirSync('test-results', { recursive: true })
mkdirSync('public/models', { recursive: true })
writeFileSync('test-results/layout.json', JSON.stringify(parts))
function run(program, ...args) {
  const result = spawnSync(program, args, { stdio: 'inherit' })
  if (result.error) throw result.error
  if (result.status !== 0) process.exit(result.status ?? 1)
}
run(
  process.env.BLENDER || 'blender',
  '-b',
  '--factory-startup',
  '--python-exit-code',
  '1',
  '-P',
  'art/island.py',
)
run(
  process.execPath,
  'node_modules/gltfpack/cli.js',
  '-i',
  'test-results/island.glb',
  '-o',
  'public/models/island.glb',
  '-cc',
  '-km',
  '-kv',
  '-vp',
  '16',
  '-vtf',
  '-v',
)
if (process.env.ART_DRAFT !== '1') {
  run(
    process.env.BLENDER || 'blender',
    '-b',
    'art/Island.blend',
    '--python-exit-code',
    '1',
    '-P',
    'art/bounce.py',
  )
  run(
    process.env.BLENDER || 'blender',
    '-b',
    'art/Island.blend',
    '--python-exit-code',
    '1',
    '-P',
    'art/kitchen_bake.py',
  )
}
