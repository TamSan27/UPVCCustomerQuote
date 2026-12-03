// Designs transcribed from the vendor's quote.xlsx. "ref" is the drawing's position in that sheet.
export const CATEGORIES = {
  Window: ["Fixed Window", "Openable (Casement) Window", "Top Open Window", "Sliding Window", "Combination Window", "Louvre & Exhaust Ventilator", "Arch & Shaped Window"],
  Door: ["Single Door", "Double Door", "Door with Side / Top Light", "Mesh Door"],
  Partition: ["Fixed Partition", "Partition with Door"],
} as const;
export type Category = keyof typeof CATEGORIES;

export interface Design {
  id: string;
  ref: number;
  category: Category;
  subtype: string;
  name: string;
  spec: string; // see design.ts
  width: number; // default size in feet
  height: number;
}

type Row = [ref: number, name: string, spec: string, width: number, height: number];

const DATA: Record<string, Row[]> = {
  "Window|Fixed Window": [
    [0, "Single fixed", "F", 3, 4], [73, "Square fixed", "F", 3, 3], [5, "2 panel fixed", "C(F,F)", 4, 4],
    [66, "3 panel fixed", "C(F,F,F)", 6, 3.5], [11, "3 panel strip", "C(F,F,F)", 6, 1.5],
    [12, "4 panel strip", "C(F,F,F,F)", 8, 1.5], [6, "4 grid fixed", "R(C(F,F),C(F,F))", 4, 5],
    [95, "6 grid fixed", "C(R(F,F,F),R(F,F,F))", 4, 5],
  ],
  "Window|Openable (Casement) Window": [
    [4, "Single openable", "CL", 2, 4], [63, "2 shutter", "C(CL,CR)", 3.936, 4.264], [26, "Fixed + openable", "C(F,CR)", 4, 4],
    [43, "Openable + fixed", "C(CL,F)", 4, 4], [72, "3 shutter", "C(CL,CL,CR)", 5.904, 4.264],
    [2, "Openable + fixed + openable", "C(CL,F,CR)", 6, 4], [49, "Fixed + openable + fixed", "C(F,CL,F)", 6, 4],
    [7, "4 shutter", "C(CL,CL,CR,CR)", 8, 4], [50, "4 panel, side openable", "C(CL,F,F,CR)", 8, 3.5],
    [53, "Fixed sides, 2 centre shutters", "C(F,CL,CR,F)", 8, 4.5], [94, "2 louvred shutters", "C(LL,LR)", 4, 4],
  ],
  "Window|Top Open Window": [
    [3, "Single top hung", "TH", 3, 2.5], [98, "Top hung + fixed", "C(TH,F)", 4, 2.5],
    [113, "Top hung + fixed + top hung", "C(TH,F,TH)", 6, 2.5], [82, "Top hung over fixed", "R(TH,F)", 3, 5],
    [70, "Fixed over top hung", "R(F,TH)", 3, 5], [92, "2 fixed over top hung", "R(F,F,TH)", 2.5, 5],
    [106, "3 top hung over 3 fixed", "R(C(TH,TH,TH),C(F,F,F))", 6, 5],
  ],
  "Window|Sliding Window": [
    [31, "2 track 2 shutter", "S(<,>)", 4, 4], [21, "Sliding with mesh", "S(>,m)", 4, 4],
    [32, "3 shutter, centre fixed", "S(<,=,>)", 6, 4], [33, "3 shutter sliding", "S(<,<>,>)", 6, 4],
    [71, "4 shutter sliding", "S(>,<>,<>,<)", 8, 4], [62, "4 shutter with 2 mesh", "S(>,m,m,<)", 8, 4],
    [87, "Sliding with 2 top fixed", "R(C(F,F),2.4*S(<,>))", 4, 5.5], [19, "Mesh sliding with top fixed", "R(C(F,F),2.6*S(>,m))", 4, 5.5],
    [107, "Sliding with top light", "R(F,2.4*S(<,>))", 4, 5.5], [93, "4 shutter with top lights", "R(C(F,F,F,F),3*S(>,<>,<>,<))", 8, 5.5],
    [37, "3 shutter with top lights", "R(C(F,2*F,F),2*S(<,=,>))", 7, 5], [111, "Sliding with fixed sides", "C(F,2*S(>,m),F)", 8, 5],
    [109, "Sliding in fixed surround", "R(C(F,2*F,F),1.6*C(F,2*S(<,>),F))", 8, 6], [101, "Openable + sliding + fixed", "C(CL,2*S(<,>),F)", 8, 4],
  ],
  "Window|Combination Window": [
    [22, "Top light + 2 shutter", "R(F,2.5*C(CL,CR))", 4, 5], [25, "Top light + fixed + openable", "R(F,2.5*C(F,CR))", 4, 5],
    [35, "Top light + 3 shutter", "R(F,3*C(CL,CL,CR))", 5.904, 6.888], [34, "2 top lights + 2 shutter", "R(C(F,F),3*C(CL,CR))", 4, 5.5],
    [18, "3 top lights + openable/fixed", "R(C(F,F,F),2.6*C(CL,F,CR))", 6, 5], [23, "3 top lights + 3 shutter", "R(C(F,F,F),3*C(CL,CL,CR))", 6, 5.5],
    [24, "4 top lights + 4 shutter", "R(C(F,F,F,F),3*C(CL,CL,CR,CR))", 8, 5.5], [115, "4 shutter + 4 bottom fixed", "R(1.6*C(CL,CL,CR,CR),C(F,F,F,F))", 8, 5],
    [75, "Centre fixed + top hung", "C(CL,R(2.2*F,TH),CR)", 6, 4], [76, "Centre fixed + small openable", "C(CL,R(F,C(CL,F)),CR)", 6, 4],
    [108, "6 grid with 2 openable", "R(C(F,F),C(CL,CR),C(F,F))", 4, 6], [103, "12 grid with 2 top hung", "R(C(F,F,F,F),C(F,TH,TH,F),C(F,F,F,F))", 8, 6],
    [96, "Openable + louvre + openable", "C(CL,L,CR)", 6, 4], [102, "Louvre + fixed", "C(L,F)", 4, 3],
    [46, "Top light + single openable", "R(F,2.5*CR)", 2.5, 5],
  ],
  "Window|Louvre & Exhaust Ventilator": [
    [8, "Louvre ventilator", "L", 3, 3], [10, "2 panel louvre", "C(L,L)", 4, 3], [15, "3 panel louvre", "C(L,L,L)", 6, 2],
    [41, "4 panel louvre", "C(L,L,L,L)", 8, 2], [9, "Louvre + exhaust", "C(1.4*L,R(1.8*X,F))", 4, 2.5],
    [65, "Louvre + exhaust + louvre", "C(1.5*L,R(1.8*X,L))", 4, 2.5], [16, "2 louvre + exhaust", "C(L,L,0.8*R(1.8*X,F))", 6, 2],
    [13, "Top hung + exhaust", "C(1.3*TH,R(1.7*X,F))", 4, 2.5], [14, "Panel + exhaust", "C(P,1.6*R(1.7*X,F))", 3, 2.5],
    [54, "Exhaust over top hung", "R(C(F,1.7*X),1.2*TH)", 3, 4], [60, "Exhaust over louvre", "R(C(1.7*X,F),1.2*L)", 3, 4],
    [45, "Exhaust, fixed and louvre", "R(C(F,1.5*X),1.2*F,1.6*L)", 2, 5],
  ],
  "Window|Arch & Shaped Window": [
    [88, "Arch top with sliding", "A(S(>,<))", 5, 5], [89, "Arch top with fixed", "A(F)", 5, 4.5], [78, "Arch sliding window", "A(S(<,>))", 4, 5],
    [79, "Right angle triangle", "T1", 4, 2.5], [97, "Gable triangle", "T2", 6, 2],
  ],
  "Door|Single Door": [
    [57, "Full panel door", "PL", 3, 7], [29, "Full glass door", "GL", 3, 7], [28, "Half glass door", "DL", 3, 7],
    [91, "3 section panel door", "T3", 3, 7], [56, "Narrow glass door", "GL", 2.5, 7],
  ],
  "Door|Double Door": [
    [30, "Double half glass door", "C(DL,DR)", 5, 7], [84, "Double glass door", "C(DL,DR)", 4.5, 7],
    [83, "French glass door", "C(GL,GR)", 5, 6], [81, "Louvred double door", "C(LL,LR)", 4, 5],
    [47, "Double panel door with top light", "R(F,2.8*C(PL,PR))", 4, 8], [52, "Double glass door with top light", "R(F,3*C(DL,DR))", 4, 8],
  ],
  "Door|Door with Side / Top Light": [
    [40, "Half glass door with top light", "R(F,3.2*DL)", 3, 8.5], [48, "Panel door with top light", "R(F,3.2*PL)", 3, 8.5],
    [69, "Door with top louvre", "R(L,2.8*DR)", 3, 8.5], [118, "Door with glass top light", "R(F,4*DL)", 3, 8],
    [42, "Door with side light", "C(1.4*DL,HP)", 5, 7], [114, "Door, side and top lights", "R(C(1.4*F,F),3*C(1.4*DL,HP))", 5, 8.5],
    [99, "Door with both side lights", "R(F,3.2*C(HP,1.4*DL,HP))", 7, 8.5],
  ],
  "Door|Mesh Door": [[117, "Sliding mesh door", "S(m)", 3, 7]],
  "Partition|Fixed Partition": [
    [66, "3 bay glass partition", "C(F,F,F)", 8, 8], [92, "3 tier partition", "R(F,F,F)", 3, 8],
    [105, "Glass over panel partition", "C(HP,HP,HP,HP)", 10, 8], [103, "Grid partition", "R(C(F,F,F,F),C(F,F,F,F),C(F,F,F,F))", 10, 8],
  ],
  "Partition|Partition with Door": [
    [90, "Door + 2 bays + top lights", "R(C(1.3*F,F,F),3*C(1.3*DL,HP,HP))", 7, 8.5],
    [104, "Centre door partition", "R(C(F,F,F),3*C(F,GL,F))", 7, 8],
    [100, "Panel door + fixed", "R(C(1.3*F,F),3*C(1.3*PL,P))", 6, 8.5],
    [105, "Long partition with door", "R(C(F,F,F,F,F,F,F),3.4*C(DL,HP,HP,HP,HP,HP,HP))", 20, 9],
  ],
};

export const DESIGNS: Design[] = Object.entries(DATA).flatMap(([key, rows]) => {
  const [category, subtype] = key.split("|") as [Category, string];
  const index = (CATEGORIES[category] as readonly string[]).indexOf(subtype);
  return rows.map(([ref, name, spec, width, height]) => ({
    id: `${category[0]}${index}-${ref}`,
    ref, category, subtype, name, spec, width, height,
  }));
});

export const getDesign = (id: string) => DESIGNS.find((d) => d.id === id);
export const ALL_SUBTYPES: string[] = Object.values(CATEGORIES).flat();

export function searchDesigns(query: string): Design[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  return DESIGNS.filter((d) => {
    const hay = `${d.category} ${d.subtype} ${d.name}`.toLowerCase();
    return words.every((w) => hay.includes(w));
  });
}
