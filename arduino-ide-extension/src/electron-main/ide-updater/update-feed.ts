import { UpdateChannel } from '../../browser/arduino-preferences';

/** Default IDE update feed: GitHub Releases of the ArduinoTechnoEduc2 fork. */
export const defaultUpdateBaseUrl =
  'https://github.com/technologiescollege/ArduinoTechnoEduc2/releases/latest/download';

/** @deprecated Use {@link defaultUpdateBaseUrl}. Kept for callers that still import this name. */
export const officialUpdateBaseUrl = defaultUpdateBaseUrl;

/**
 * Base URL of a custom update server to test the IDE updater with.
 */
export const updateBaseUrlEnvKey = 'ARDUINO_IDE_UPDATE_BASE_URL';

const loopbackHostnames = ['localhost', '127.0.0.1', '[::1]'];

export interface UpdateFeed {
  /** electron-updater channel name (`latest` / `beta`), not the preference enum. */
  readonly channel: string;
  readonly url: string;
}

/**
 * Map IDE preference channels onto electron-builder update files
 * (`latest.yml` / `beta.yml`) published on the fork's GitHub Releases.
 */
export function updateFeed(
  channel: UpdateChannel,
  env: NodeJS.ProcessEnv = process.env
): UpdateFeed {
  if (!Object.values(UpdateChannel).includes(channel)) {
    console.error(
      `Invalid IDE update channel: ${channel}. Using ${UpdateChannel.Stable}.`
    );
    channel = UpdateChannel.Stable;
  }
  const baseUrl = updateBaseUrl(env[updateBaseUrlEnvKey]);
  const isNightly = channel === UpdateChannel.Nightly;
  return {
    channel: isNightly ? 'beta' : 'latest',
    // Nightly/prerelease builds are published under the same Releases feed;
    // electron-updater picks beta.yml when channel is `beta`.
    url: baseUrl,
  };
}

function updateBaseUrl(override: string | undefined): string {
  if (!override) {
    return defaultUpdateBaseUrl;
  }
  const url = parseUpdateBaseUrl(override);
  if (!url) {
    console.error(
      `Invalid ${updateBaseUrlEnvKey}: ${override}. Using ${defaultUpdateBaseUrl}.`
    );
    return defaultUpdateBaseUrl;
  }
  const baseUrl = url.href.replace(/\/+$/, '');
  console.warn(`Using a custom IDE update base URL: ${baseUrl}`);
  return baseUrl;
}

export function parseUpdateBaseUrl(raw: string): URL | undefined {
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    return undefined;
  }
  if (url.username || url.password || url.search || url.hash) {
    return undefined;
  }
  const valid =
    url.protocol === 'https:' ||
    (url.protocol === 'http:' && loopbackHostnames.includes(url.hostname));
  return valid ? url : undefined;
}
