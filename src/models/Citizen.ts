import { CitizenDTO } from './types';

export class Citizen {
  private readonly _id: string;
  private readonly _citizenCode: string;
  private _firstName: string;
  private _middleName: string;
  private _lastName: string;
  private _birthDate: string;
  private _contactNumber: string;
  private _email: string;
  private _address: string;
  private _district: string;
  private _idType: string;
  private _idNumber: string;
  private readonly _registeredAt: string;
  private readonly _createdBy: string;

  constructor(dto: CitizenDTO) {
    if (!dto.firstName.trim() || !dto.lastName.trim()) {
      throw new Error('Citizen first name and last name are required.');
    }
    this._id = dto.id;
    this._citizenCode = dto.citizenCode;
    this._firstName = dto.firstName.trim().slice(0, 80);
    this._middleName = (dto.middleName || '').trim().slice(0, 80);
    this._lastName = dto.lastName.trim().slice(0, 80);
    this._birthDate = (dto.birthDate || '').slice(0, 32);
    this._contactNumber = dto.contactNumber.trim().slice(0, 40);
    this._email = (dto.email || '').trim().slice(0, 200);
    this._address = dto.address.trim().slice(0, 240);
    this._district = dto.district.trim().slice(0, 120);
    this._idType = dto.idType.trim().slice(0, 80);
    this._idNumber = dto.idNumber.trim().slice(0, 80);
    this._registeredAt = dto.registeredAt;
    this._createdBy = dto.createdBy;
  }

  get id(): string {
    return this._id;
  }

  get citizenCode(): string {
    return this._citizenCode;
  }

  get firstName(): string {
    return this._firstName;
  }

  get middleName(): string {
    return this._middleName;
  }

  get lastName(): string {
    return this._lastName;
  }

  get birthDate(): string {
    return this._birthDate;
  }

  get contactNumber(): string {
    return this._contactNumber;
  }

  get email(): string {
    return this._email;
  }

  get address(): string {
    return this._address;
  }

  get district(): string {
    return this._district;
  }

  get idType(): string {
    return this._idType;
  }

  get idNumber(): string {
    return this._idNumber;
  }

  get registeredAt(): string {
    return this._registeredAt;
  }

  get createdBy(): string {
    return this._createdBy;
  }

  public getFullName(): string {
    const middleInitial = this._middleName ? ` ${this._middleName.charAt(0).toUpperCase()}.` : '';
    return `${this._lastName}, ${this._firstName}${middleInitial}`;
  }

  public getNaturalName(): string {
    const middle = this._middleName ? ` ${this._middleName}` : '';
    return `${this._firstName}${middle} ${this._lastName}`;
  }

  public getFormattedAddress(): string {
    return `${this._address}, ${this._district}`;
  }

  public matchesQuery(query: string): boolean {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      this._citizenCode.toLowerCase().includes(q) ||
      this.getFullName().toLowerCase().includes(q) ||
      this.getNaturalName().toLowerCase().includes(q) ||
      this._contactNumber.toLowerCase().includes(q) ||
      this._district.toLowerCase().includes(q) ||
      this._idNumber.toLowerCase().includes(q)
    );
  }

  public updateContactDetails(updates: {
    contactNumber: string;
    email: string;
    address: string;
    district: string;
  }): void {
    const contact = updates.contactNumber.trim().slice(0, 40);
    const address = updates.address.trim().slice(0, 240);
    const district = updates.district.trim().slice(0, 120);
    const email = updates.email.trim().slice(0, 200);

    if (contact.length < 3) {
      throw new Error('Contact number must be at least 3 characters.');
    }
    if (address.length < 2) {
      throw new Error('Street / house address must be at least 2 characters.');
    }
    if (district.length < 2) {
      throw new Error('District / Barangay is required.');
    }

    this._contactNumber = contact;
    this._email = email;
    this._address = address;
    this._district = district;
  }

  public toJSON(): CitizenDTO {
    return {
      id: this._id,
      citizenCode: this._citizenCode,
      firstName: this._firstName,
      middleName: this._middleName,
      lastName: this._lastName,
      birthDate: this._birthDate,
      contactNumber: this._contactNumber,
      email: this._email,
      address: this._address,
      district: this._district,
      idType: this._idType,
      idNumber: this._idNumber,
      registeredAt: this._registeredAt,
      createdBy: this._createdBy,
    };
  }

  public static fromJSON(dto: CitizenDTO): Citizen {
    return new Citizen(dto);
  }
}
