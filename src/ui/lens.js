import { T } from '../world/craft.js'
// Only allocate depth and colour attachments while the camera is in use.
export function lens(renderer, world, camera) {
  const size = new T.Vector2(),
    screen = new T.Scene(),
    eye = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1)
  const buffer = new T.WebGLRenderTarget(1, 1, { depthTexture: new T.DepthTexture(1, 1) })
  const uniforms = {
    photo: { value: buffer.texture },
    depth: { value: buffer.depthTexture },
    size: { value: size },
    clip: { value: new T.Vector2() },
    focus: { value: 4 },
    aperture: { value: 0 },
    gain: { value: 1 },
  }
  const quad = new T.Mesh(
    new T.PlaneGeometry(2, 2),
    new T.ShaderMaterial({
      uniforms,
      vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader: `varying vec2 v;
 uniform sampler2D photo,depth;uniform vec2 size,clip;uniform float focus,aperture,gain;
 void main(){
 float z=texture2D(depth,v).x;
 float d=clip.x*clip.y/(clip.y-z*(clip.y-clip.x));
 float radius=clamp(abs(d-focus)/d,0.,1.)*aperture*size.y/800.;
 vec3 colour=texture2D(photo,v).rgb;
 if(radius>.3){
 for(int i=1;i<=16;i++){float k=float(i)*2.39996;vec2 p=vec2(sin(k),cos(k))*sqrt(float(i)/16.);colour+=texture2D(photo,v+p*radius/size).rgb;}
 colour/=17.;
 }
 gl_FragColor=vec4(colour*gain,1.);
 #include <colorspace_fragment>
 }`,
    }),
  )
  screen.add(quad)
  return {
    draw() {
      renderer.getDrawingBufferSize(size)
      buffer.setSize(size.x, size.y)
      uniforms.clip.value.set(camera.near, camera.far)
      renderer.setRenderTarget(buffer)
      renderer.render(world, camera)
      renderer.setRenderTarget(null)
      renderer.render(screen, eye)
    },
    set(focus, aperture, gain) {
      uniforms.focus.value = focus
      uniforms.aperture.value = aperture
      uniforms.gain.value = gain
    },
    dispose() {
      buffer.dispose()
      quad.geometry.dispose()
      quad.material.dispose()
    },
  }
}
