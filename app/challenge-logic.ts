export const farmLevels = [
  ["Dcc", "..."],
  ["D.c", "..c", "c.."],
  ["D#c", ".#.", "c.."],
  ["Dcg", ".#.", "g.c"],
  ["D..c", "###.", "c..g", ".#.."],
  ["D.gc", ".##.", "g..c", ".g.."],
  ["D#..c", ".#.#.", ".s.#g", "##.#.", "c...."],
  ["D.g.g", ".#.#.", "s#c#s", ".#.#.", "g...g"],
  ["D..#gc", "##.#..", "cg.#s.", ".#.#.#", ".s....", "c.#g.c"],
  ["D.c#gc", ".#.#.#", "s..#c.", "##g#.#", "cg...s", "c#.s#c"],
];

export type FarmFrame = {
  x:number; y:number; planted:string[]; worked:string[]; harvested:string[];
  action:string; line:number;
};
export const initialFarm: FarmFrame = {x:0,y:0,planted:[],worked:[],harvested:[],action:"",line:0};
export function tile(cell:string,key:string,frame:FarmFrame) {
  if(frame.harvested.includes(key))return ".";
  if(frame.worked.includes(key))return "c";
  if(frame.planted.includes(key))return "g";
  return cell;
}

export const farmUnlocks = {
  right:1, harvest:1, down:2, left:2, up:3, water:4, for:5, if:6, plant:7
} as const;
export type FarmCommand = keyof typeof farmUnlocks;
type Instruction = {
  line:number; action:FarmCommand; count?:number;
  body?:Instruction[]; otherwise?:Instruction[];
};

// Parse only this miniature Python grammar, including branches that never execute.
function parseFarm(source:string,field:number) {
  if(source.length>4000)throw Error("Keep programs within 4,000 characters.");
  const lines=source.split("\n").map((raw,i)=>{
    const code=raw.split("#")[0].trimEnd().replace(/\t/g,"    ");
    return {line:i+1,text:code.trimStart(),indent:code.length-code.trimStart().length};
  }).filter(row=>row.text);
  let cursor=0;
  function block(indent:number,depth:number):Instruction[]{
    if(depth>10)throw Error("Use at most 10 nested blocks.");
    const commands:Instruction[]=[];
    while(cursor<lines.length){
      const {line,text,indent:spaces}=lines[cursor];
      if(spaces<indent)break;
      if(spaces>indent)throw Error("Check the indentation on line "+line+".");
      cursor++;
      const call=/^drone\.(left|right|up|down|plant|water|harvest)\(\s*\)$/.exec(text);
      const loop=/^for +([a-zA-Z_]\w*) +in +range\(\s*([1-9]|1\d|20)\s*\)\s*:$/.exec(text);
      const condition=/^if +drone\.is_ripe\(\s*\)\s*:$/.test(text);
      if(!call&&!loop&&!condition)throw Error("Line "+line+" does not match a command in the guide.");
      if(loop&&["drone","range","if","for","in","else"].includes(loop[1]))throw Error("Use i as the loop name on line "+line+".");
      const action=(call?call[1]:loop?"for":"if") as FarmCommand;
      if(farmUnlocks[action]>field)throw Error(action+" unlocks in field "+farmUnlocks[action]+".");
      const command:Instruction={line,action};
      function body(){
        const next=lines[cursor];
        if(!next||next.indent<=indent)throw Error("Indent a command after line "+lines[cursor-1].line+".");
        return block(next.indent,depth+1);
      }
      if(loop)command.count=Number(loop[2]);
      if(loop||condition)command.body=body();
      if(condition&&lines[cursor]?.indent===indent&&/^else\s*:$/.test(lines[cursor].text)){
        cursor++;
        command.otherwise=body();
      }
      commands.push(command);
    }
    return commands;
  }
  return block(0,0);
}

export function runFarm(map:string[],source:string) {
  const frames=[initialFarm];
  const field=farmLevels.findIndex(level=>level.join("/")===map.join("/"))+1;
  let error="",steps=0;
  function run(commands:Instruction[]){
    for(const {action,line,count,body,otherwise} of commands){
      if(++steps>3000)throw Error("Shorten the loops in your program.");
      const last=frames[frames.length-1];
      if(action==="for"){
        for(let j=0;j<count!;j++)run(body!);
        continue;
      }
      if(action==="if"){
        const ripe=tile(map[last.y][last.x],last.x+","+last.y,last)==="c";
        run(ripe?body!:otherwise??[]);
        continue;
      }
      if(frames.length>=201)throw Error("The program is limited to 200 actions.");
      const x=last.x+Number(action==="right")-Number(action==="left");
      const y=last.y+Number(action==="down")-Number(action==="up");
      const key=x+","+y;
      const cell=tile(map[y]?.[x],key,last);
      if(!cell||cell==="#")throw Error("Line "+line+" hits a rock or the field boundary.");
      if(action==="plant"&&cell!=="s")throw Error("Line "+line+" needs a brown soil plot.");
      if(action==="water"&&cell!=="g")throw Error("Line "+line+" needs a seedling.");
      if(action==="harvest"&&cell!=="c")throw Error("Line "+line+" needs ripe wheat.");
      frames.push({
        x,y,action,line,
        planted:action==="plant"?[...last.planted,key]:last.planted,
        worked:action==="water"?[...last.worked,key]:last.worked,
        harvested:action==="harvest"?[...last.harvested,key]:last.harvested,
      });
    }
  }
  try { run(parseFarm(source,field||farmLevels.length)); }
  catch(reason){error=reason instanceof Error?reason.message:"Check your program."}
  const target=map.join("").match(/[cgs]/g)?.length??0;
  return {frames,error,target,solved:!error&&frames[frames.length-1].harvested.length===target};
}

const size = 128;
const wave = (frequency: number, sample: number) => Math.sin(2 * Math.PI * frequency * sample / size);
export const filterNames = ["Low-pass", "High-pass", "Gain ×2", "Attenuate ×½"] as const;
export type Filter = typeof filterNames[number];
export const filterLevels: { input: [number, number][]; expected: Filter[]; slots: number }[] = [
  { input: [[2, .7], [16, .4]], expected: ["Low-pass"], slots: 1 },
  { input: [[3, .6], [18, .45]], expected: ["High-pass"], slots: 1 },
  { input: [[2, .4], [17, .45]], expected: ["Low-pass", "Gain ×2"], slots: 2 },
  { input: [[2, .7], [23, .8]], expected: ["High-pass", "Attenuate ×½"], slots: 2 },
  { input: [[2, .65], [10, .22], [22, .5]], expected: ["High-pass", "Low-pass", "Gain ×2"], slots: 3 },
];

export function signal(input: [number, number][], filters: (Filter | "")[]) {
  const components = filters.reduce((parts, filter) => parts.map(([frequency, amplitude]): [number, number] => {
    if (filter === "Low-pass") return [frequency, frequency <= 12 ? amplitude : 0];
    if (filter === "High-pass") return [frequency, frequency >= 8 ? amplitude : 0];
    if (filter === "Gain ×2") return [frequency, amplitude * 2];
    if (filter === "Attenuate ×½") return [frequency, amplitude / 2];
    return [frequency, amplitude];
  }), input);
  return Array.from({ length: size }, (_, sample) => components.reduce((sum, [frequency, amplitude]) => sum + amplitude * wave(frequency, sample), 0));
}
