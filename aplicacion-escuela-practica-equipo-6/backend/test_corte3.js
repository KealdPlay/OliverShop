const { realizarCorte } = require('./src/controllers/cashCutController');

async function testController() {
  const req = { user: { id_usuario: 1 } };
  const res = {
    status: (code) => {
      console.log('Status:', code);
      return {
        json: (data) => console.log('JSON:', JSON.stringify(data, null, 2))
      };
    },
    json: (data) => console.log('JSON:', JSON.stringify(data, null, 2)),
  };

  try {
    await realizarCorte(req, res);
  } catch (e) {
    console.error('Uncaught Error:', e);
  }
}

testController();
