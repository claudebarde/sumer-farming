// Isolated, deterministic art-direction scene. No game API, account, or storage writes.
import Phaser from 'phaser';
import {drawMapBase} from '../../src/client/game/phaser/mapBase';
import {createBuildingShadows} from '../../src/client/game/phaser/buildingShadows';
import {prepareBuildingTexture} from '../../src/client/game/phaser/buildingTexture';
import {prepareFarmerTexture} from '../../src/client/game/phaser/farmerTexture';
import {FARMER_HARVEST_BOUNDS} from '../../src/client/game/phaser/farmerHarvest';
import {roadTextures} from '../../src/client/game/phaser/roadTextures';
import {DONKEY_FRAME_BOUNDS} from '../../src/client/game/phaser/donkeySprites';
const base='/src/assets/sprite_assets/pngs/v2/isometric-test/';
const sources={ground:'ground-non-arable.png',soil:'ground-arable.png',river:'river-water-isometric.png',road:'roads/road-ne-sw.png',corner:'roads/road-nw-ne.png',junction:'roads/road-nw-ne-se.png',donkey:'donkey/donkey-idle-isometric.webp',house:'farm-finish-pale-plaster.png',oven:'bread-oven-isometric.png',warehouse:'warehouse-isometric.png',mill:'mill-isometric.webp',barley:'barley-isometric-ripe.png',farmer:'farmer-harvest-02.png',dog:'dog-idle-sitting.png',pen:'sheep/sheep-pen-empty-test.png',grass:'sheep/sheep-pen-grass.png',adult:'sheep/sheep-adult-animations/sheep-adult-lower-01.png',lamb:'sheep/sheep-lamb-animations/sheep-lamb-lower-01.png',palm:'date-palms/date-palm-isometric-ripe.png',bush:'bush-isometric-01.png',bread:'bread-oven-active/bread-basket-isometric.png'};
const pt=(c:number,r:number)=>({x:(c-r)*48,y:(c+r)*24});
class PromotionalFarm extends Phaser.Scene {
 preload(){for(const [key,url] of Object.entries(sources))this.load.image('src-'+key,base+url);this.load.image('src-reeds','/src/assets/sprite_assets/pngs/reeds-plant.png');}
 create(){
  for(const key of [...Object.keys(sources),'reeds']){
   const src=this.textures.get('src-'+key).getSourceImage() as HTMLImageElement;
   const actor=['farmer','donkey','dog','adult','lamb','barley','palm','bush','reeds','bread','mill'].includes(key);
   const bounds=key==='donkey'?DONKEY_FRAME_BOUNDS:key==='farmer'?FARMER_HARVEST_BOUNDS[1]:['adult','lamb'].includes(key)?{left:0,top:0,right:src.width-1,bottom:src.height-1}:undefined;
   this.textures.addCanvas(key,actor?prepareFarmerTexture(src,key==='barley'?.6:.15,bounds,512):prepareBuildingTexture(src,{maxSize:1024,sharpen:.35}));
  }
  const roadArt=roadTextures(...['road','corner','junction'].map(key=>this.textures.get(key).getSourceImage() as HTMLCanvasElement) as [HTMLCanvasElement,HTMLCanvasElement,HTMLCanvasElement]);
  for(const [mask,canvas] of Object.entries(roadArt))this.textures.addCanvas('connected-road-'+mask,canvas);
  const isRoad=(c:number,r:number)=>c>=0&&c<12&&r>=0&&(r===5||(c===5&&r<5));
  const bounds={minimumColumn:0,maximumColumn:11,minimumRow:0,maximumRow:11};
  drawMapBase(this,bounds);
  const buildingShadows=createBuildingShadows(this,bounds);
  // All positions use the same 96×48 isometric projection as the farm.
  for(let c=0;c<12;c++)for(let r=0;r<12;r++){
   const p=pt(c,r);const river=r===10;const crop=c>=5&&c<=8&&r>=6&&r<=8;
   this.add.image(p.x,p.y,river?'river':crop?'soil':'ground').setDisplaySize(96.5,48.5).setDepth(-1000+c+r);
   if(isRoad(c,r)){
    const mask=(isRoad(c-1,r)?1:0)|(isRoad(c,r-1)?2:0)|(isRoad(c+1,r)?4:0)|(isRoad(c,r+1)?8:0);
    this.add.image(p.x,p.y,'connected-road-'+mask).setDisplaySize(96,48).setDepth(-900);
   }
  }
  const shadow=(x:number,y:number,w:number,h:number)=>this.add.ellipse(x-12,y-5,w,h,0x594024,.13).setDepth(y-120);
  const building=(key:string,c:number,r:number,size:number,origin=.78)=>{const p=pt(c+.5,r+.5);const sprite=this.add.image(p.x,p.y,key).setOrigin(.5,origin).setDisplaySize(size,size).setDepth(p.y);buildingShadows.add(sprite);return sprite;};
  building('house',3,3,256,.78);
  building('warehouse',6,0,210,.78);
  building('oven',3,6,180,.76);
  building('mill',1,6,140,.76);
  const b=pt(4.3,7);this.add.image(b.x,b.y,'bread').setOrigin(.5,.9).setDisplaySize(48,48).setDepth(b.y);
  for(let c=5;c<=8;c++)for(let r=6;r<=8;r++){
   if((c===7||c===8)&&r===7)continue;
   const p=pt(c,r);this.add.image(p.x-4,p.y+2,'barley').setOrigin(.5,84/128).setDisplaySize(98,98).setDepth(p.y-8);
  }
  const pen=pt(7.5,3.5);
  this.add.image(pen.x,pen.y-1,'grass').setDisplaySize(174,174).setDepth(pen.y-100);
  this.add.image(pen.x,pen.y,'pen').setOrigin(.5,.565).setDisplaySize(196,196).setDepth(pen.y);
  // Reuse the game's foreground-fence cut so animals stand inside the pen.
  const source=this.textures.get('pen').getSourceImage() as HTMLCanvasElement;
  const canvas=document.createElement('canvas');canvas.width=source.width;canvas.height=source.height;
  const ctx=canvas.getContext('2d')!;ctx.beginPath();ctx.moveTo(0,source.height*.39);ctx.lineTo(source.width*.5,source.height*.595);ctx.lineTo(source.width,source.height*.39);ctx.lineTo(source.width,source.height);ctx.lineTo(0,source.height);ctx.closePath();ctx.clip();ctx.drawImage(source,0,0);this.textures.addCanvas('fence',canvas);
  [[-30,0,'adult',40],[12,-7,'lamb',32],[36,15,'lamb',32]].forEach(([x,y,key,size])=>this.add.image(pen.x+Number(x),pen.y+Number(y),String(key)).setOrigin(.5,.86).setDisplaySize(Number(size),Number(size)).setDepth(pen.y+1));
  this.add.image(pen.x,pen.y,'fence').setOrigin(.5,.565).setDisplaySize(196,196).setDepth(pen.y+2);
  const f=pt(7,7);shadow(f.x,f.y,32,10);this.add.image(f.x,f.y,'farmer').setOrigin(.5,.94).setDisplaySize(64,64).setDepth(f.y+1);
  const d=pt(8,7);shadow(d.x,d.y,23,8);this.add.image(d.x,d.y,'dog').setOrigin(.5,.94).setDisplaySize(42,42).setDepth(d.y+1);
  const donkey=pt(10,5);shadow(donkey.x,donkey.y,38,12);this.add.image(donkey.x,donkey.y,'donkey').setOrigin(.5,.94).setDisplaySize(68,68).setDepth(donkey.y+1);
  for(const [c,r,key,size] of [[.3,8.3,'palm',150],[0,6.5,'bush',60],[10,2,'bush',55],[10,8,'reeds',70],[2,9,'reeds',58],[11,11,'bush',50]] as const){const p=pt(c,r);this.add.image(p.x,p.y,key).setOrigin(.5,.9).setDisplaySize(size,size).setDepth(p.y);}
  // Subtle warm morning grade, applied only to this promotional scene.
  buildingShadows.render(9);
  this.add.rectangle(0,260,1280,720,0xffd28c,.035).setDepth(10000);
  this.cameras.main.setZoom(3).centerOn(0,260);
  document.documentElement.dataset.ready='true';
 }
}
new Phaser.Game({type:Phaser.CANVAS,width:3840,height:2160,backgroundColor:'#f4e6c8',banner:false,audio:{noAudio:true},scene:PromotionalFarm});
