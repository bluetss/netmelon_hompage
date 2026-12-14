// Staging only. The end-anchored all-path rule is more specific than a CDN's
// injected Allow: / under REP longest-match handling. Keep the plain rule too.
export const companyStagingRobots='User-agent: *\nDisallow: /\nDisallow: /*$\n';
