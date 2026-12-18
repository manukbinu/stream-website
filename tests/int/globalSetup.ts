import fs from 'fs'

/** Starts every test run from an empty test database. */
export default function setup() {
  for (const suffix of ['', '-shm', '-wal']) fs.rmSync(`stream-holding.test.db${suffix}`, { force: true })
}
