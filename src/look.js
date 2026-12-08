// Two looks share one site: the painted look (the address as it is) and the black-and-white Bento look (the
// same address with ?bento on the end, e.g. /?bento). The flag is set on <html> by index.html before the first
// paint; tokens.css reads it.
export const isPaint = !new URLSearchParams(window.location.search).has("bento");
