#include "tree_sitter/parser.h"
enum TokenType { INTERPOLATED_TEMPLATE_START };
void *tree_sitter_strudel_external_scanner_create(void) { return NULL; }
void tree_sitter_strudel_external_scanner_destroy(void *p) { (void)p; }
unsigned tree_sitter_strudel_external_scanner_serialize(void *p, char *b) { (void)p; (void)b; return 0; }
void tree_sitter_strudel_external_scanner_deserialize(void *p, const char *b, unsigned l) { (void)p; (void)b; (void)l; }
bool tree_sitter_strudel_external_scanner_scan(void *payload, TSLexer *lexer, const bool *valid_symbols) {
  (void)payload;
  if (!valid_symbols[INTERPOLATED_TEMPLATE_START]) return false;
  // mark end at current position (zero-width)
  lexer->mark_end(lexer);
  // look ahead
  while (!lexer->eof(lexer)) {
    int32_t c = lexer->lookahead;
    if (c == '`') return false;
    if (c == '\\') { lexer->advance(lexer, false); if (!lexer->eof(lexer)) lexer->advance(lexer, false); continue; }
    if (c == '$') {
      lexer->advance(lexer, false);
      if (lexer->lookahead == '{') {
        lexer->result_symbol = INTERPOLATED_TEMPLATE_START;
        return true;
      }
      continue;
    }
    lexer->advance(lexer, false);
  }
  return false;
}
