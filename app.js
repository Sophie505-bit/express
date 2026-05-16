export default function appSrc(express, bodyParser, createReadStream, crypto, http) {
  const app = express();

  app.use(bodyParser.urlencoded({ extended: false }));
  app.use(bodyParser.json());

  app.use((req, res, next) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,PATCH,OPTIONS,DELETE');
    next();
  });

  app.options('*', (req, res) => {
    res.sendStatus(200);
  });

  app.use((req, res, next) => {
    if (!req.path.endsWith('/')) {
      const query = req.url.includes('?') ? req.url.slice(req.url.indexOf('?')) : '';
      res.redirect(308, req.path + '/' + query);
      return;
    }
    next();
  });

  app.get('/login/', (req, res) => {
    res.send('sofia');
  });

  app.get('/code/', (req, res) => {
    createReadStream(import.meta.url.substring(7)).pipe(res);
  });

  app.get('/sha1/:input/', (req, res) => {
    res.send(crypto.createHash('sha1').update(req.params.input).digest('hex'));
  });

  const handleReq = (req, res) => {
    const addr = req.query.addr || req.body.addr;
    if (!addr) {
      return res.status(400).send('missing addr');
    }
    http.get(addr, (response) => {
      let data = '';
      response.on('data', (chunk) => { data += chunk; });
      response.on('end', () => { res.send(data); });
      response.on('error', () => { res.status(500).send('error'); });
    }).on('error', () => {
      res.status(500).send('error');
    });
  };

  app.get('/req/', handleReq);
  app.post('/req/', handleReq);

  app.all('/*', (req, res) => {
    res.send('sofia');
  });

  return app;
}
