export interface Owner {
  fullName: string;
  phone: string; // without country code, default code on the form is +971
}

export interface Company {
  name: string;
  legalAddress: string;
  taxId: string;
  role: string;
  message: string;
}

const stamp = Date.now();

export const owner: Owner = {
  fullName: 'John Doe',
  phone: '501234567',
};

export const company: Company = {
  name: `QA Test Company ${stamp}`,
  legalAddress: 'Building A1, Dubai Digital Park, Dubai Silicon Oasis, Dubai',
  taxId: '123456789',
  role: 'CTO',
  message: 'Automated test request. Please ignore.',
};
