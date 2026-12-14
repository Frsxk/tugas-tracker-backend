const prisma = require('../prisma/client');
const { trimIfString, validateCourse } = require('../utils/validation');

exports.getAll = async (req, res) => {
  const mataKuliah = await prisma.mataKuliah.findMany({
    where: { userId: req.userId },
    include: { _count: { select: { tugas: true } } }
  });
  res.json(mataKuliah);
};

exports.getById = async (req, res) => {
  const mataKuliah = await prisma.mataKuliah.findFirst({
    where: { id: req.params.id, userId: req.userId },
    include: { tugas: true, _count: { select: { tugas: true } } }
  });
  if (!mataKuliah) return res.status(404).json({ error: 'Mata Kuliah not found' });
  res.json(mataKuliah);
};

exports.create = async (req, res) => {
  const body = req.body ?? {};
  const error = validateCourse(body);
  if (error) return res.status(400).json({ error });

  const { nama, deskripsi, sks, totalPertemuan, minKehadiran } = body;
  const mataKuliah = await prisma.mataKuliah.create({
    data: { nama: nama.trim(), deskripsi, sks, totalPertemuan, minKehadiran, userId: req.userId }
  });
  res.status(201).json(mataKuliah);
};

exports.update = async (req, res) => {
  const body = req.body ?? {};
  const error = validateCourse(body, { partial: true });
  if (error) return res.status(400).json({ error });

  const { nama, deskripsi, sks, totalPertemuan, minKehadiran } = body;
  const mataKuliah = await prisma.mataKuliah.updateMany({
    where: { id: req.params.id, userId: req.userId },
    data: { nama: trimIfString(nama), deskripsi, sks, totalPertemuan, minKehadiran }
  });
  if (mataKuliah.count === 0) return res.status(404).json({ error: 'Mata Kuliah not found' });
  res.json({ message: 'Updated successfully' });
};

exports.delete = async (req, res) => {
  const result = await prisma.mataKuliah.deleteMany({
    where: { id: req.params.id, userId: req.userId }
  });
  if (result.count === 0) return res.status(404).json({ error: 'Mata Kuliah not found' });
  res.status(204).send();
};
