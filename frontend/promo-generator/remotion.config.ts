/**
 * Remotion Configuration
 * Configures the video composition pipeline
 */

import { Config } from '@remotion/cli/config';

Config.setVideoImageFormat('png');
Config.setOutputLocation('output/[root]/video-[hook].mp4');
Config.setChromiumOpenGlRenderer('software');
Config.setCrf(23);
Config.setPixelFormat('yuv420p');

export default Config;