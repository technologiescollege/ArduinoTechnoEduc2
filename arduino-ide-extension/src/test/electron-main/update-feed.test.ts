import { expect } from 'chai';
import { UpdateChannel } from '../../browser/arduino-preferences';
import {
  defaultUpdateBaseUrl,
  parseUpdateBaseUrl,
  updateBaseUrlEnvKey,
  updateFeed,
} from '../../electron-main/ide-updater/update-feed';

describe('update-feed', () => {
  describe('parseUpdateBaseUrl', () => {
    [
      defaultUpdateBaseUrl,
      'https://downloads.arduino.cc/arduino-ide',
      'https://example.com/feed',
      'http://localhost:8000',
      'http://127.0.0.1:8000',
      'http://[::1]:8000',
    ].forEach((url) =>
      it(`should accept '${url}'`, () =>
        expect(parseUpdateBaseUrl(url)).to.be.not.undefined)
    );

    [
      '',
      'downloads.arduino.cc/arduino-ide',
      'http://downloads.arduino.cc/arduino-ide',
      'http://localhost.example.com',
      'http://192.168.1.1:8000',
      'http://0.0.0.0:8000',
      'https://user:pass@downloads.arduino.cc/arduino-ide',
      'https://user@downloads.arduino.cc/arduino-ide',
      'https://downloads.arduino.cc/arduino-ide?channel=beta',
      'https://downloads.arduino.cc/arduino-ide#beta',
      'file:///tmp/feed',
      'ftp://localhost/feed',
    ].forEach((url) =>
      it(`should reject '${url}'`, () =>
        expect(parseUpdateBaseUrl(url)).to.be.undefined)
    );

    it('should normalize the URL', () =>
      expect(
        parseUpdateBaseUrl(' HTTPS://Example.COM/feed/ ')?.href
      ).to.be.equal('https://example.com/feed/'));
  });

  describe('updateFeed', () => {
    it('should use the fork GitHub Releases feed by default', () => {
      const feed = updateFeed(UpdateChannel.Stable, {});
      expect(feed.url).to.be.equal(defaultUpdateBaseUrl);
      expect(feed.channel).to.be.equal('latest');
    });

    it('should map nightly to the beta electron-updater channel', () => {
      const feed = updateFeed(UpdateChannel.Nightly, {});
      expect(feed.url).to.be.equal(defaultUpdateBaseUrl);
      expect(feed.channel).to.be.equal('beta');
    });

    it('should honor ARDUINO_IDE_UPDATE_BASE_URL', () => {
      const feed = updateFeed(UpdateChannel.Stable, {
        [updateBaseUrlEnvKey]: 'https://example.com/feed/',
      });
      expect(feed.url).to.be.equal('https://example.com/feed');
      expect(feed.channel).to.be.equal('latest');
    });
  });
});
