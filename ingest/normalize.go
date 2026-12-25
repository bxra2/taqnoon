package ingest

import "github.com/bxra2/taqnun/internal/normalize"

// removeDiacritics strips Arabic diacritical marks (harakat), mirroring the
// frontend's removeDiacritics() utility.
func removeDiacritics(s string) string {
	return normalize.RemoveDiacritics(s)
}

func normLatin(s string) string {
	return normalize.Latin(s)
}

func normArabic(s string) string {
	return normalize.Arabic(s)
}

func normText(s string) string {
	return normalize.Text(s)
}

// nullIfSame returns nil when the normalized value equals the raw value, so
// the text is stored only once; read paths use COALESCE(x_norm, x).
func nullIfSame(norm, raw string) interface{} {
	if norm == raw {
		return nil
	}
	return norm
}

// nullIfEmpty stores NULL instead of '' — NULL needs no record header byte
// and every read path already COALESCEs these columns back to ''.
func nullIfEmpty(s string) interface{} {
	if s == "" {
		return nil
	}
	return s
}
