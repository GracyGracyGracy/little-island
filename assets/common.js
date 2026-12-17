import * as T from 'three';
export const mat=(color,roughness=.88)=>new T.MeshStandardMaterial({color,roughness,flatShading:true});
export const palette={wood:mat(0x684633), cream:mat(0xead6ad), roof:mat(0xb26b42), stone:mat(0x82765e), glass: new T.MeshStandardMaterial({color:0x76a99c,transparent:true,opacity:.35,roughness:.22,side:T.DoubleSide}), dark:mat(0x314f49), leaves:[mat(0x54733a),mat(0x759247),mat(0x8b9b54)]};
export function mesh(g,m,p,x=0,y=0,z=0){let o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;p.add(o);return o}
export function box(p,m,x,y,z,w,h,d){return mesh(new T.BoxGeometry(w,h,d),m,p,x,y,z)}
export function cylinder(p,m,x,y,z,r1,r2,h,n=12){return mesh(new T.CylinderGeometry(r1,r2,h,n),m,p,x,y,z)}
export function ball(p,m,x,y,z,r,detail=1){return mesh(new T.IcosahedronGeometry(r,detail),m,p,x,y,z)}
export function beam(p,m,a,b,w=.12){const v=new T.Vector3(...a),u=new T.Vector3(...b),d=u.clone().sub(v),o=box(p,m,...v.add(u).multiplyScalar(.5).toArray(),w,d.length(),w);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());return o}
export function seeded(s=48){return ()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296}}
