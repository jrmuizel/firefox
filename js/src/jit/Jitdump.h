/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

#ifndef jit_JitDump_h
#define jit_JitDump_h

/*
   This file provides the necessary data structures to meet the JitDump
   specification as of
   https://github.com/torvalds/linux/blob/f2906aa863381afb0015a9eb7fefad885d4e5a56/tools/perf/Documentation/jitdump-specification.txt
*/

#include <cstdint>

namespace js {
namespace jit {

// JitDump record types
enum {
  JIT_CODE_LOAD = 0,
  JIT_CODE_MOVE,
  JIT_CODE_DEBUG_INFO,
  JIT_CODE_CLOSE,
  JIT_CODE_UNWINDING_INFO,

  // Extension understood by samply, see SamplyJitCodeDebugInfo2Record.
  SAMPLY_JIT_CODE_DEBUG_INFO2 = 827346260
};

// File header
struct JitDumpHeader {
  uint32_t magic;
  uint32_t version;
  uint32_t total_size;
  uint32_t elf_mach;
  uint32_t pad1;
  uint32_t pid;
  uint64_t timestamp;
  uint64_t flags;
};

// Header for each record
struct JitDumpRecordHeader {
  uint32_t id;
  uint32_t total_size;
  uint64_t timestamp;
};

// Load record
struct JitDumpLoadRecord {
  JitDumpRecordHeader header;

  // Payload
  uint32_t pid;
  uint32_t tid;
  uint64_t vma;
  uint64_t code_addr;
  uint64_t code_size;
  uint64_t code_index;
};

// Debug record
struct JitDumpDebugRecord {
  JitDumpRecordHeader header;

  // Debug header
  uint64_t code_addr;
  uint64_t nr_entry;
};

struct JitDumpDebugEntry {
  uint64_t code_addr;
  uint32_t line;
  uint32_t discrim;
};

// A more compact replacement for JitDumpDebugRecord which also describes
// inlined calls. This is an extension to the jitdump format; samply implements
// it, and perf skips it.
//
// Followed by |code_offset_count| SamplyCodeOffsetRecords sorted by offset,
// |source_position_count| SamplySourcePositions, and |string_count|
// nul-terminated UTF-8 strings. Like the other debug records, it has to precede
// the load record for the same code.
struct SamplyJitCodeDebugInfo2Record {
  JitDumpRecordHeader header;

  uint64_t code_addr;
  uint64_t code_offset_count;
  uint64_t source_position_count;
  uint64_t string_count;
};

// Maps the code from |code_offset| up to the next record's offset to a source
// position.
struct SamplyCodeOffsetRecord {
  uint32_t code_offset;      // Relative to the record's |code_addr|.
  uint32_t source_position;  // Index into the source positions.
};

// All lines and columns are 1-based, with 0 meaning unknown.
struct SamplySourcePosition {
  int32_t caller_index;    // Index of the call site's source position if this is
                           // in an inlined function, -1 otherwise.
  uint32_t function_name;  // Index into the strings.
  int32_t file;            // Index into the strings, or -1 if unknown.
  uint32_t function_start_line;
  uint32_t function_start_column;
  uint32_t line;
  uint32_t column;
};

static_assert(sizeof(SamplyJitCodeDebugInfo2Record) == 48);
static_assert(sizeof(SamplyCodeOffsetRecord) == 8);
static_assert(sizeof(SamplySourcePosition) == 28);

}  // namespace jit
}  // namespace js

#endif /* jit_JitDump_h */
