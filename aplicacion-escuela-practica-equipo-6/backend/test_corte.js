const { sequelize, Sale } = require('./src/models');
const { Op } = require('sequelize');

async function test() {
  try {
    const data = await Sale.findAll({
      where: {
        fecha: { [Op.gt]: sequelize.literal("'2026-04-01 07:40:28'") }
      }
    });
    console.log('Success, length:', data.length);
  } catch (e) {
    console.error('Error insert:', e.message);
  }
}

test();

