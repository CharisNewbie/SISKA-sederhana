export const validateNim = (nim) => {
  if (!nim || nim.trim() === '') {
    return 'NIM tidak boleh kosong';
  }
  if (!/^[A-Za-z0-9]+$/.test(nim)) {
    return 'NIM hanya boleh berisi huruf dan angka';
  }
  return null;
};

export const validateNama = (nama) => {
  if (!nama || nama.trim() === '') {
    return 'Nama tidak boleh kosong';
  }
  if (nama.trim().length < 3) {
    return 'Nama minimal 3 karakter';
  }
  return null;
};

export const validateProgramStudi = (prodi) => {
  if (!prodi || prodi.trim() === '') {
    return 'Program studi tidak boleh kosong';
  }
  return null;
};

export const validateSemester = (semester) => {
  const num = parseInt(semester, 10);
  if (isNaN(num) || num < 1 || num > 14) {
    return 'Semester harus bernilai 1 - 14';
  }
  return null;
};

export const validateIpk = (ipk) => {
  const num = parseFloat(ipk);
  if (isNaN(num) || num < 0 || num > 4) {
    return 'IPK harus berada pada rentang 0.00 - 4.00';
  }
  return null;
};

export const validateMahasiswa = (data) => {
  const errors = {};

  const nimErr = validateNim(data.nim);
  if (nimErr) errors.nim = nimErr;

  const namaErr = validateNama(data.nama);
  if (namaErr) errors.nama = namaErr;

  const prodiErr = validateProgramStudi(data.program_studi);
  if (prodiErr) errors.program_studi = prodiErr;

  const semErr = validateSemester(data.semester);
  if (semErr) errors.semester = semErr;

  const ipkErr = validateIpk(data.ipk);
  if (ipkErr) errors.ipk = ipkErr;

  return errors;
};
