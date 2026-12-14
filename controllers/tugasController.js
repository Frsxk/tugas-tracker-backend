const prisma = require('../prisma/client');
const { trimIfString, validateTask } = require('../utils/validation');

const withCourse = { mataKuliah: { select: { id: true, nama: true, sks: true } } };

// A task may only point at a course its owner created.
const ownsCourse = async (mataKuliahId, userId) => {
  if (typeof mataKuliahId !== 'string' || mataKuliahId === '') return false;
  const course = await prisma.mataKuliah.findFirst({
    where: { id: mataKuliahId, userId },
    select: { id: true }
  });
  return Boolean(course);
};

exports.getAll = async (req, res) => {
  const tugas = await prisma.tugas.findMany({
    where: { userId: req.userId },
    include: withCourse
  });
  res.json(tugas);
};

exports.getById = async (req, res) => {
  const tugas = await prisma.tugas.findFirst({
    where: { id: req.params.id, userId: req.userId },
    include: withCourse
  });
  if (!tugas) return res.status(404).json({ error: 'Tugas not found' });
  res.json(tugas);
};

exports.create = async (req, res) => {
  const body = req.body ?? {};
  const error = validateTask(body);
  if (error) return res.status(400).json({ error });
  const { nama, deskripsi, status, deadline, mataKuliahId } = body;
  if (!(await ownsCourse(mataKuliahId, req.userId))) {
    return res.status(404).json({ error: 'Mata Kuliah not found' });
  }

  const tugas = await prisma.tugas.create({
    data: {
      nama: nama.trim(),
      deskripsi,
      status: status ?? 'PENDING',
      deadline: new Date(deadline),
      mataKuliahId,
      userId: req.userId
    },
    include: withCourse
  });
  res.status(201).json(tugas);
};

exports.update = async (req, res) => {
  const body = req.body ?? {};
  const error = validateTask(body, { partial: true });
  if (error) return res.status(400).json({ error });
  const { nama, deskripsi, status, deadline, mataKuliahId } = body;
  if (mataKuliahId !== undefined && !(await ownsCourse(mataKuliahId, req.userId))) {
    return res.status(404).json({ error: 'Mata Kuliah not found' });
  }

  const tugas = await prisma.tugas.updateMany({
    where: { id: req.params.id, userId: req.userId },
    data: {
      nama: trimIfString(nama),
      deskripsi,
      status,
      deadline: deadline === undefined ? undefined : new Date(deadline),
      mataKuliahId
    }
  });
  if (tugas.count === 0) return res.status(404).json({ error: 'Tugas not found' });
  res.json({ message: 'Updated successfully' });
};

exports.delete = async (req, res) => {
  const result = await prisma.tugas.deleteMany({
    where: { id: req.params.id, userId: req.userId }
  });
  if (result.count === 0) return res.status(404).json({ error: 'Tugas not found' });
  res.status(204).send();
};
