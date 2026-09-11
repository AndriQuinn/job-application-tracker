// jest.polyfills.ts (new file)
import { TextEncoder, TextDecoder } from 'util'
global.TextEncoder = TextEncoder
global.TextDecoder = TextDecoder as any /* eslint-disable-line @typescript-eslint/no-explicit-any */