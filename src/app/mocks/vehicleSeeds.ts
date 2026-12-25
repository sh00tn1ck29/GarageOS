import type { VehicleOwner } from '@/entities/vehicle';

export const orderVehicles = [
  ['Honda Civic', 'WA 46021', 'Jakub Kowalski'],
  ['Volkswagen Passat', 'WPI 46428', 'Maria Jankowska'],
  ['BMW 320i', 'WPR 46835', 'Bartosz Nowicki'],
  ['Audi Q3', 'WX 47242', 'Hanna Dąbrowska'],
  ['Lexus NX 300h', 'WE 46354', 'Hanna Dąbrowska'],
  ['Honda Civic', 'WA 46761', 'Kamil Jabłoński'],
  ['Volkswagen Passat', 'WPI 47168', 'Julia Szymańska'],
  ['Škoda Octavia', 'WD 85139', 'Tomasz Adamczyk'],
  ['Toyota Corolla', 'WZ 36571', 'Ewa Wójcik'],
  ['Volvo XC60', 'WI 12867', 'Piotr Zieliński'],
  ['Mazda CX-5', 'WU 28014', 'Zofia Mazur'],
  ['Ford Focus', 'WE 37192', 'Adam Lewandowski'],
  ['Kia Sportage', 'WW 34721', 'Anna Nowak'],
] as const;

const extraVehicles = [
  ['Toyota Corolla', 'WPI 46058', 'Zofia Nowak'],
  ['BMW 320i', 'WPR 46095', 'Piotr Wiśniewski'],
  ['Audi A4 Avant', 'WX 46132', 'Anna Wójcik'],
  ['Mercedes-Benz C 220 d', 'WE 46169', 'Mateusz Kamiński'],
  ['Volkswagen Golf', 'WA 46206', 'Alicja Lewandowska'],
  ['Mazda CX-5', 'WPI 46243', 'Michał Zieliński'],
  ['Subaru Forester', 'WPR 46280', 'Julia Szymańska'],
  ['Ford Focus', 'WX 46317', 'Adam Woźniak'],
  ['Kia Sportage', 'WA 46391', 'Kamil Wróbel'],
  ['Renault Clio', 'WE 46465', 'Aleksandra Duda'],
  ['Toyota Yaris', 'WPR 46502', 'Maria Mazur'],
  ['Hyundai Tucson', 'WX 46539', 'Jan Kaczmarek'],
  ['Volvo V60', 'WA 46576', 'Natalia Baran'],
  ['Opel Astra', 'WPI 46613', 'Artur Michalski'],
  ['Audi A6', 'WE 46650', 'Bartosz Nowicki'],
  ['Volkswagen Golf', 'WPR 46687', 'Olga Król'],
  ['Nissan Qashqai', 'WX 46724', 'Anna Wójcik'],
  ['Honda Accord', 'WE 46798', 'Marek Kowalczyk'],
  ['Mazda 3', 'WPI 46872', 'Piotr Zieliński'],
  ['Toyota RAV4', 'WE 46909', 'Karol Lewandowski'],
  ['Škoda Superb', 'WA 46946', 'Maria Jankowska'],
  ['Ford Kuga', 'WX 46983', 'Paulina Lis'],
] as const;

export const seeds = [...orderVehicles, ...extraVehicles];
export const seedOwners: VehicleOwner[] = seeds.flatMap(([, , name], index) =>
  seeds.findIndex((row) => row[2] === name) === index
    ? [
        {
          id: 'C-' + (100 + index),
          name,
          phone: '+48 000 240 ' + (310 + index),
        },
      ]
    : [],
);
