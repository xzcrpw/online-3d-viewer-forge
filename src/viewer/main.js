import { view } from '@forge/bridge';
import * as OV from 'online-3d-viewer';
import { FILE_PARAMS, listPageAttachments, downloadAttachment } from '../confluence.js';

const DEFAULTS = { canvaswidth: 'auto', canvasheight: '400px', backgroundcolor: 'ffffff', defaultcolor: 'eeeeee' };

function message(contentDiv, text) {
  contentDiv.innerHTML = '';
  const div = document.createElement('div');
  div.className = 'msg';
  div.textContent = text;
  contentDiv.appendChild(div);
  return div;
}

function showModel(contentDiv, config, files) {
  contentDiv.innerHTML = '';
  let backgroundColor = new OV.RGBAColor(255, 255, 255, 0);
  if (config.backgroundcolor && config.backgroundcolor.length === 6) {
    backgroundColor = OV.HexStringToRGBAColor(config.backgroundcolor);
  }
  let defaultColor = new OV.RGBColor(200, 200, 200);
  if (config.defaultcolor && config.defaultcolor.length === 6) {
    defaultColor = OV.HexStringToRGBColor(config.defaultcolor);
  }
  const sides = ['posx', 'negx', 'posy', 'negy', 'posz', 'negz'];
  const viewer = new OV.EmbeddedViewer(contentDiv, {
    backgroundColor,
    defaultColor,
    environmentSettings: new OV.EnvironmentSettings(
      sides.map((s) => `envmaps/fishermans_bastion/${s}.jpg`),
      false
    ),
  });
  const scale = window.devicePixelRatio || 1.0;
  viewer.canvas.width = contentDiv.clientWidth * scale;
  viewer.canvas.height = contentDiv.clientHeight * scale;
  viewer.LoadModelFromFileList(files);
}

async function run() {
  const contentDiv = document.getElementById('content');
  const context = await view.getContext();
  const ext = context.extension || {};
  // Macros inserted by the Connect version keep their parameters; Forge exposes them in config.
  const config = { ...DEFAULTS, ...(ext.config || {}) };
  contentDiv.style.width = config.canvaswidth || DEFAULTS.canvaswidth;
  contentDiv.style.height = config.canvasheight || DEFAULTS.canvasheight;

  const wanted = FILE_PARAMS.map((p) => config[p]).filter((v) => v && v.length > 0);
  if (wanted.length === 0) {
    message(contentDiv, 'Edit the macro and choose a 3D model attached to this page.');
    return;
  }
  const pageId = ext.content && ext.content.id;
  const progress = message(contentDiv, 'Downloading attachments...');
  try {
    const attachments = await listPageAttachments(pageId);
    const selected = wanted
      .map((name) => attachments.find((a) => a.title === name))
      .filter(Boolean);
    if (selected.length === 0) {
      progress.textContent = `Attachment "${wanted[0]}" was not found on this page.`;
      return;
    }
    const files = await Promise.all(selected.map((a) => downloadAttachment(pageId, a)));
    showModel(contentDiv, config, files);
  } catch (e) {
    console.error(e);
    progress.textContent = 'Failed to download attachments.';
  }
}

window.addEventListener('load', () => { run(); });
