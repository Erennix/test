import sanitizeHtml from "sanitize-html";

export function sanitizeUserText(input: string): string {
  return sanitizeHtml(input, {
    allowedTags: [],
    allowedAttributes: {},
    disallowedTagsMode: "discard",
  }).trim();
}
