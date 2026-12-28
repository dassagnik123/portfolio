/* Vercel Web Analytics on every page: visits, visitors, pages, where they came from, country and device.
   The numbers are in the Vercel project's Analytics tab (turned on there). Loaded by each page's <head>. */
import { inject } from "@vercel/analytics";

inject();
