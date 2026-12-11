const prisma = require('../prisma/client');
const { isNumberInRange } = require('../utils/validation');

const validateNama = (nama) => {
  if (typeof nama !== 'string' || nama.trim().length < 1 || nama.trim().length > 60) {
    return 'nama must be a string of 1-60 characters';
  }
  return null;
};

const validateBobot = (bobot) => {
  if (!isNumberInRange(bobot, 0, 100) || bobot === 0) {
    return 'bobot must be a number greater than 0 and at most 100';
  }
  return null;
};

const validateNilai = (nilai) => {
  if (nilai === null) return null;
  return isNumberInRange(nilai, 0, 100) ? null : 'nilai must be a number between 0 and 100, or null';
};

const validateOptional = (value, validator) => (value === undefined ? null : validator(value));

exports.getAll = async (req, res) => {
  try {
    const { mataKuliahId } = req.query;
    if (mataKuliahId !== undefined && (typeof mataKuliahId !== 'string' || mataKuliahId === '')) {
      return res.status(400).json({ error: 'mataKuliahId must be a non-empty string' });
    }

    const komponen = await prisma.komponenNilai.findMany({
      where: {
        userId: req.userId,
        ...(mataKuliahId !== undefined && { mataKuliahId })
      },
      orderBy: { createdAt: 'asc' }
    });
    res.json(komponen);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.create = async (req, res) => {
  try {
    const { nama, bobot, nilai, mataKuliahId } = req.body ?? {};
    const error =
      validateNama(nama) ??
      validateBobot(bobot) ??
      validateOptional(nilai, validateNilai);
    if (error) return res.status(400).json({ error });
    if (typeof mataKuliahId !== 'string' || mataKuliahId === '') {
      return res.status(400).json({ error: 'mataKuliahId must be a non-empty string' });
    }

    const course = await prisma.mataKuliah.findFirst({
      where: { id: mataKuliahId, userId: req.userId },
      select: { id: true }
    });
    if (!course) return res.status(404).json({ error: 'Mata Kuliah not found' });

    const komponen = await prisma.komponenNilai.create({
      data: {
        nama: nama.trim(),
        bobot,
        nilai: nilai ?? null,
        mataKuliahId,
        userId: req.userId
      }
    });
    res.status(201).json(komponen);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.update = async (req, res) => {
  try {
    const { nama, bobot, nilai } = req.body ?? {};
    const error =
      validateOptional(nama, validateNama) ??
      validateOptional(bobot, validateBobot) ??
      validateOptional(nilai, validateNilai);
    if (error) return res.status(400).json({ error });

    const where = { id: req.params.id, userId: req.userId };
    const data = {
      ...(nama !== undefined && { nama: nama.trim() }),
      ...(bobot !== undefined && { bobot }),
      ...(nilai !== undefined && { nilai })
    };
    if (Object.keys(data).length > 0) {
      await prisma.komponenNilai.updateMany({ where, data });
    }

    const komponen = await prisma.komponenNilai.findFirst({ where });
    if (!komponen) return res.status(404).json({ error: 'Komponen Nilai not found' });
    res.json(komponen);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.delete = async (req, res) => {
  try {
    const result = await prisma.komponenNilai.deleteMany({
      where: { id: req.params.id, userId: req.userId }
    });
    if (result.count === 0) return res.status(404).json({ error: 'Komponen Nilai not found' });
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
