module.exports = async (req, res) => {
  const { handleApi, sendJson } = await import('../lib/apiHandler.mjs');
  const reqUrl = new URL(req.url || '/api/video-context', 'https://localhost');
  const handled = await handleApi(req, res, reqUrl);
  if (!handled) sendJson(res, 404, { error: 'Not found' });
};
