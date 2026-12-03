// Types, rates and drawings follow the vendor's "Drawing Worksheet.xlsx".
import { LEGACY_DESIGNS } from "./legacy-designs";

export const CATEGORIES = {
  Window: ["Fixed Window", "Top open Window", "Fixed Louvers", "Fixed Louvers with Fan", "Open Window with Fan", "Top Open Window with Fixed", "Open Windows", "Open Windows with Fixed", "Open Windows with Fixed Louvers", "Sliding Windows", "Sliding Windows with Fixed", "Sliding with Mesh window", "Fixed with Mesh window", "Arch fixed with open Window", "Arch fixed with Sliding Window", "Arch fixed with Fixed Window", "Triangle Fixed Window"],
  Door: ["UPVC Office Door", "UPVC Office Door with Fixed"],
  Partition: ["UPVC Partition"],
} as const;
export type Category = keyof typeof CATEGORIES;

export interface Design {
  id: string;
  ref: number; // serial number of the type in the worksheet
  category: Category;
  subtype: string;
  name: string;
  spec: string; // see design.ts
  width: number; // default size in feet
  height: number;
}

type Row = [name: string, spec: string, width: number, height: number];
type Group = [ref: number, category: Category, subtype: string, rate: number, rows: Row[]];

// rate is Rs per sqft before GST
const GROUPS: Group[] = [
  [1, "Window", "Fixed Window", 250, [
    ["Square fixed", "F", 3, 3],
    ["Single fixed", "F", 3, 4],
    ["2 panel fixed", "C(F,F)", 4, 4],
    ["3 panel fixed", "C(F,F,F)", 6, 3.5],
    ["4 grid fixed", "R(C(F,F),C(F,F))", 4, 5],
    ["4 panel strip", "C(F,F,F,F)", 8, 1.5],
    ["3 panel strip", "C(F,F,F)", 6, 1.5],
    ["Single strip", "F", 5, 1.5],
  ]],
  [2, "Window", "Top open Window", 280, [
    ["Single top open", "TH", 3, 2.5],
    ["2 top open", "C(TH,TH)", 6, 2.5],
  ]],
  [3, "Window", "Fixed Louvers", 240, [
    ["Louvre", "L", 3, 3],
    ["2 panel louvre", "C(L,L)", 4, 3],
    ["4 panel louvre", "C(L,L,L,L)", 8, 2],
    ["3 panel louvre", "C(L,L,L)", 6, 2],
  ]],
  [4, "Window", "Fixed Louvers with Fan", 220, [
    ["Panel + exhaust", "C(P,1.6*R(1.7*X,F))", 3, 2.5],
    ["Louvre + exhaust", "C(1.4*L,R(1.8*X,L))", 4, 2.5],
    ["2 louvre + exhaust", "C(L,L,0.8*R(1.8*X,F))", 6, 2],
    ["Exhaust over louvre", "R(C(1.7*X,F),1.2*L)", 3, 3],
    ["Exhaust, fixed and louvre", "R(C(F,1.5*X),1.2*F,1.6*L)", 2, 5],
  ]],
  [5, "Window", "Open Window with Fan", 260, [
    ["Top open + exhaust", "C(1.4*TH,R(1.8*X,F))", 4, 2.5],
    ["Exhaust over top open", "R(C(F,1.7*X),1.2*TH)", 3, 3],
  ]],
  [6, "Window", "Top Open Window with Fixed", 260, [
    ["Fixed over top open", "R(F,TH)", 3, 4],
    ["Top open over fixed", "R(TH,F)", 3, 4],
    ["Top open + fixed + top open", "C(TH,F,TH)", 6, 2.5],
    ["6 grid with 2 openable", "R(C(F,F),C(CL,CR),C(F,F))", 4, 6],
    ["12 grid with 2 top open", "R(C(F,F,F,F),C(F,TH,TH,F),C(F,F,F,F))", 8, 6],
  ]],
  [7, "Window", "Open Windows", 450, [
    ["2 shutter, wide centre", "C(CL,E,CR)", 6, 4],
    ["2 shutter", "C(CL,CR)", 4, 4],
    ["2 shutter narrow", "C(CL,CR)", 3, 4],
    ["Single openable", "CL", 2, 4],
    ["3 shutter", "C(CL,CL,CR)", 6, 4],
    ["4 shutter narrow", "C(CL,CL,CR,CR)", 6, 3.5],
    ["4 shutter", "C(CL,CL,CR,CR)", 8, 4],
  ]],
  [8, "Window", "Open Windows with Fixed", 430, [
    ["Top light + 2 shutter", "R(F,2.5*C(CL,CR))", 4, 5],
    ["Top light + 3 shutter", "R(F,2.5*C(CL,CL,CR))", 6, 5],
    ["Fixed sides + 4 shutter", "C(F,CL,CL,CR,CR,F)", 10, 4],
    ["4 top lights, side openable", "R(C(F,F,F,F),3*C(CL,F,F,CR))", 8, 5],
    ["Top light + single openable", "R(F,2.5*CR)", 2.5, 5],
    ["3 top lights + openable", "R(C(F,F,F),2.6*C(F,CL,F))", 5, 4],
    ["Centre fixed + top open", "C(CL,R(2.2*F,TH),CR)", 6, 4],
    ["Centre fixed + small openable", "C(CL,R(F,CL),CR)", 6, 4],
    ["Side openable, 2 fixed", "C(CL,F,F,CR)", 8, 3.5],
    ["4 shutter + 4 bottom fixed", "R(1.6*C(CL,CL,CR,CR),C(F,F,F,F))", 8, 5],
    ["3 top open over 3 fixed", "R(C(TH,TH,TH),C(F,F,F))", 6, 5],
  ]],
  [9, "Window", "Open Windows with Fixed Louvers", 430, [
    ["Openable + louvre + openable", "C(CL,L,CR)", 6, 4],
  ]],
  [10, "Window", "Sliding Windows", 350, [
    ["2 shutter sliding", "S(<,>)", 4, 4],
    ["3 shutter sliding", "S(<,<>,>)", 6, 4],
  ]],
  [11, "Window", "Sliding Windows with Fixed", 370, [
    ["3 shutter, centre fixed", "S(<,=,>)", 6, 4],
    ["3 panel, narrow centre", "S(=,=,=)", 6, 4],
    ["Sliding with 2 top fixed", "R(C(F,F),2.4*S(<,>))", 4, 5.5],
    ["Sliding with top light", "R(F,2.4*S(<,>))", 4, 5.5],
    ["3 shutter with top lights", "R(C(F,2*F,F),2*S(<,=,>))", 7, 5],
    ["Sliding with fixed sides", "C(F,2*S(<,>),F)", 8, 4],
  ]],
  [12, "Window", "Sliding with Mesh window", 400, [
    ["Sliding with mesh", "S(>,m)", 4, 4],
    ["4 shutter with 2 mesh", "S(>,m,m,<)", 8, 4],
  ]],
  [13, "Window", "Fixed with Mesh window", 420, [
    ["Fixed mesh", "MS", 2, 3.5],
    ["Mesh sliding with top fixed", "R(F,2.6*S(>,m))", 4, 5.5],
    ["Mesh sliding with fixed sides", "C(F,2*S(>,m),F)", 8, 5],
    ["Mesh sliding with 2 top fixed", "R(C(F,F),2.6*S(>,m))", 4, 5.5],
  ]],
  [14, "Door", "UPVC Office Door", 400, [
    ["Single door", "DL", 3, 7],
    ["Double door", "C(DL,DR)", 5, 7],
    ["Louvred double door", "C(VL,VR)", 6, 7],
  ]],
  [15, "Door", "UPVC Office Door with Fixed", 480, [
    ["Door with top light", "R(F,3.2*DL)", 3, 8.5],
    ["Door with side and top lights", "R(C(1.4*F,F),3*C(1.4*DL,HP))", 5, 8.5],
    ["Door with side light", "C(1.4*DL,HP)", 5, 7],
  ]],
  [16, "Window", "Arch fixed with open Window", 500, [
    ["Arch over 4 shutter", "A(C(CL,CL,CR,CR))", 8, 6],
    ["Tall arch, 2 stacks", "A(C(R(C(CL,CR),F,C(CL,CR),F),E,R(C(CL,CR),F,C(CL,CR),F)))", 8, 12],
  ]],
  [17, "Window", "Arch fixed with Sliding Window", 400, [
    ["Arch top with sliding", "A(S(>,<))", 5, 5],
  ]],
  [18, "Window", "Arch fixed with Fixed Window", 350, [
    ["Arch top with fixed", "A(F)", 5, 4],
  ]],
  [19, "Window", "Triangle Fixed Window", 350, [
    ["Gable triangle", "T2", 8, 2.5],
    ["Sloped top", "TZ", 5, 3.5],
  ]],
  [20, "Partition", "UPVC Partition", 480, [
    ["Long partition with door", "R(C(F,F,F,F,F,F,F,F),3.4*C(2*DL,HP,HP,HP,HP,HP,HP))", 16, 9],
    ["Door + 2 bays + top lights", "R(C(1.3*F,F,F),3*C(1.3*DL,HP,HP))", 7, 8.5],
    ["Centre door partition", "R(F,3*C(HP,DL,HP))", 7, 8.5],
    ["Centre double door partition", "R(C(F,2*F,F),3*C(HP,DL,DR,HP))", 9, 8.5],
    ["Door + fixed + top lights", "R(C(1.4*F,F),3*C(1.4*DL,HP))", 5, 8.5],
    ["Double door with top light", "R(F,3*C(DL,DR))", 4, 8],
  ]],
];

export const DESIGNS: Design[] = GROUPS.flatMap(([ref, category, subtype, , rows]) =>
  rows.map(([name, spec, width, height], i) => ({ id: `g${ref}-${i + 1}`, ref, category, subtype, name, spec, width, height })),
);
export const SHEET_RATES: Record<string, number> = Object.fromEntries(GROUPS.map(([, , subtype, rate]) => [subtype, rate]));

export const getDesign = (id: string) => DESIGNS.find((d) => d.id === id) ?? LEGACY_DESIGNS.find((d) => d.id === id);
export const ALL_SUBTYPES: string[] = Object.values(CATEGORIES).flat();

export function searchDesigns(query: string): Design[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  return DESIGNS.filter((d) => {
    const hay = `${d.category} ${d.subtype} ${d.name}`.toLowerCase();
    return words.every((w) => hay.includes(w));
  });
}
