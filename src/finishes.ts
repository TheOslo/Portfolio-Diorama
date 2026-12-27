import * as THREE from 'three'

// Blender UVs are in metres, with U along the long edge of each individual piece.
function surface(repeat: number, pattern: (u: number, v: number, grain: number) => number) {
  const size = 512
  const data = new Uint8Array(size * size * 4)
  let seed = 807
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      seed = (seed * 16807) % 2147483647
      const value = pattern((x / size) * 2 * Math.PI, (y / size) * 2 * Math.PI, seed / 2147483647 - 0.5)
      const i = (y * size + x) * 4
      data[i] = data[i + 1] = data[i + 2] = THREE.MathUtils.clamp(value, 0, 255)
      data[i + 3] = 255
    }
  }
  const texture = new THREE.DataTexture(data, size, size)
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping
  texture.repeat.setScalar(repeat)
  texture.magFilter = THREE.LinearFilter
  texture.minFilter = THREE.LinearMipmapLinearFilter
  texture.anisotropy = 4
  texture.generateMipmaps = true
  texture.needsUpdate = true
  return texture
}

const { sin, cos } = Math
// One raised channel per 27 cm. Use a filtered height map so glancing light picks
// up the shoulders without adding ribs to the mesh or the walking boundary.
const channels = surface(1 / 0.27, (u) => {
  const d = Math.abs(u / (2 * Math.PI) - 0.5)
  return 140 + 109 * THREE.MathUtils.smoothstep(d, 0.16, 0.31)
})
const oak = surface(0.69, (u, v, n) => {
  const rings = 28 * v + sin(u * 2 + sin(v * 5)) * 1.1 + 0.6 * sin(4 * u + v * 8) + 1.9 * sin(v * 7)
  const pores = Math.pow(0.5 + 0.5 * sin(2 * rings + sin(3 * u + v)), 6)
  return 232 + 9 * sin(rings) - 26 * pores + 8 * cos(9 * v + sin(u)) + 19 * n
})
const stone = surface(
  1.4,
  (u, v, n) => 229 + 8 * sin(3 * u + cos(7 * v)) + 8 * cos(13 * v + sin(u * 9)) + 36 * n,
)
const textile = surface(4, (u, v, n) => 224 + 14 * cos(93 * u) * sin(93 * v) + 37 * n)
const lawn = surface(
  0.68,
  (u, v, n) =>
    206 + 6 * sin(3 * u + cos(5 * v)) + 8 * cos(9 * v + sin(u * 4)) + 6 * cos(27 * v + 19 * u) + 103 * n,
)
const plaster = surface(0.7, (u, v, n) => 240 + 7 * cos(63 * v + sin(u)) + 18 * n)

export function finishMaterial(
  base: THREE.MeshStandardMaterial,
  garden: THREE.Texture,
  room: THREE.Texture,
  daylight: THREE.Texture,
  kitchen: THREE.Texture,
) {
  const local = base.name.startsWith('Kitchen ')
  const name = base.name.replace(/^Kitchen /, '')
  const coat = ['Lacquer', 'Enamel', 'Porcelain', 'Marine paint'].includes(name)
  const fabric = ['Cotton', 'Weave', 'Flatweave', 'Throw'].includes(name)
  const mat = coat || fabric ? new THREE.MeshPhysicalMaterial() : base
  if (mat instanceof THREE.MeshPhysicalMaterial) {
    THREE.MeshStandardMaterial.prototype.copy.call(mat, base)
    if (coat) {
      mat.clearcoat = name === 'Marine paint' ? 0.12 : 0.31
      mat.clearcoatRoughness = 0.35
    } else {
      mat.sheen = 0.34
      mat.sheenColor.set('#ddc7af')
      mat.sheenRoughness = 0.82
    }
  }
  mat.name = name
  mat.side = ['Leaf', 'Bloom', 'Grass', 'Throw'].includes(name) ? THREE.DoubleSide : THREE.FrontSide
  const outdoors = [
    'Marine paint',
    'Cladding',
    'Glass',
    'Bark',
    'Meadow',
    'Earth',
    'Grass',
    'Leaf',
    'Bloom',
    'Sandstone',
    'Lacquer',
    'Oiled teak',
  ].includes(name)
  mat.envMap = local ? kitchen : outdoors ? garden : room
  mat.envMapIntensity = outdoors ? 0.48 : 1.1
  if (local) {
    mat.envMapIntensity = name === 'Enamel' ? 0.8 : 0.94
    if (name === 'Porcelain') mat.roughness = 0.25
    if (name === 'Graphite') mat.roughness = 0.29
    if (name === 'Nickel') mat.roughness = 0.23
    if (mat instanceof THREE.MeshPhysicalMaterial) {
      mat.clearcoatRoughness = name === 'Porcelain' ? 0.22 : 0.36
      mat.clearcoat = name === 'Enamel' ? 0.48 : 0.29
    }
  }
  function detail(map: THREE.Texture, relief: number) {
    mat.map = map
    mat.bumpMap = map
    mat.bumpScale = relief
  }
  if (name === 'Oak' || name === 'Oiled teak') detail(oak, 0.0005)
  if (name === 'Cladding') detail(channels, 0.075)
  if (name === 'Flatweave') mat.shadowSide = THREE.BackSide
  if (name === 'Meadow') detail(lawn, 0.0011)
  if (name === 'Limewash') {
    detail(plaster, 0.0006)
    // Sample timber in wall space. The skirting continues past panel seams without protruding.
    mat.onBeforeCompile = (shader) => {
      shader.uniforms.timber = { value: oak }
      shader.vertexShader =
        'varying vec3 wallPoint;\n' +
        shader.vertexShader.replace(
          '#include <worldpos_vertex>',
          '#include <worldpos_vertex>\n wallPoint = (modelMatrix * vec4(transformed,1.)).xyz;',
        )
      shader.fragmentShader =
        'uniform sampler2D timber; varying vec3 wallPoint;\n' +
        shader.fragmentShader.replace(
          '#include <map_fragment>',
          `#include <map_fragment>
         float along = wallPoint.x + wallPoint.z;
         if (wallPoint.y < .14) {
           float lip = 1. - smoothstep(.001,.005,abs(wallPoint.y-.128));
           diffuseColor.rgb *= vec3(.57,.34,.18) * (.95 + .35*lip)
             * texture2D(timber,vec2(along,wallPoint.y)*.69).r;
         } else if (wallPoint.x > 7.12 && wallPoint.z < -1.2) {
           float slat = fract((wallPoint.z+2.01)/.115);
           float relief = smoothstep(.08,.18,slat)*(1.-smoothstep(.76,.92,slat));
           diffuseColor.rgb *= vec3(.65,.39,.19) * (.33+.74*relief)
             * texture2D(timber,wallPoint.yz*.69).r;
         }`,
        )
    }
  }
  if (name === 'Earth' || name === 'Sandstone') detail(stone, 0.003)
  if (fabric) detail(textile, 0.0002)
  if (name === 'Display') mat.envMapIntensity = 0.54
  if (['Oak', 'Oiled teak', 'Weave', 'Flatweave'].includes(name)) {
    mat.customProgramCacheKey = () => 'floor-' + name
    // Project the Cycles irradiance map only onto boards and rugs at floor level.
    // Direct sunlight and specular highlights still follow the real-time lighting.
    mat.onBeforeCompile = (shader) => {
      if (name === 'Flatweave') {
        shader.fragmentShader = shader.fragmentShader.replace(
          '#include <map_fragment>',
          `#include <map_fragment>
           vec2 inset = vec2(1.405,1.66) - abs(floorPosition.xz - vec2(-1.65,4.91));
           float hem = min(inset.x, inset.y);
           float border = (1.-smoothstep(.017,.024,abs(hem-.125))) + (1.-smoothstep(.008,.014,abs(hem-.20)));
           diffuseColor.rgb *= mix(vec3(1.),vec3(.63,.33,.19),border);`,
        )
      }
      shader.uniforms.floorLight = { value: daylight }
      shader.vertexShader =
        'varying vec3 floorPosition;\n' +
        shader.vertexShader.replace(
          '#include <worldpos_vertex>',
          '#include <worldpos_vertex>\n floorPosition = (modelMatrix * vec4(transformed, 1.)).xyz;',
        )
      shader.fragmentShader =
        'uniform sampler2D floorLight; varying vec3 floorPosition;\n' +
        shader.fragmentShader.replace(
          '#include <lights_fragment_end>',
          `#include <lights_fragment_end>
          if (floorPosition.y > -.006 && floorPosition.y < .023) {
            vec3 bounce = texture2D(floorLight, .5 + floorPosition.xz * vec2(.0625,-.0625)).rgb;
            float luminance = dot(bounce, vec3(.2126, .7152, .0722));
            vec3 irradiance = mix(vec3(luminance), bounce, .48);
            reflectedLight.indirectDiffuse = mix(reflectedLight.indirectDiffuse, diffuseColor.rgb * irradiance, .74);
          }`,
        )
    }
  }
  if (name === 'Glass') {
    mat.transparent = true
    mat.depthWrite = false
    mat.opacity = 0.13
    mat.envMapIntensity = 1.2
    // A thin pane reflects the sky more strongly at grazing angles. Keep the rooms readable head-on.
    mat.onBeforeCompile = (shader) => {
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        `float rim = pow(1. - abs(dot(normal, normalize(vViewPosition))), 4.);
         outgoingLight = .65 * outgoingLight + reflectedLight.indirectSpecular * 5.5 + vec3(.025,.09,.16);
         vec3 pane = cameraPosition - mat3(transpose(viewMatrix)) * vViewPosition;
         float kitchenPane = step(pane.x,0.) * step(pane.z,-2.);
         outgoingLight += kitchenPane * vec3(.045,.088,.14) * smoothstep(.4,2.6,pane.y);
         diffuseColor.a = .24 + .52 * rim - kitchenPane * .075 * (1. - rim);
         #include <opaque_fragment>`,
      )
    }
  }
  mat.needsUpdate = true
  return mat
}

// Kitchen UVs exist only on static, flat receivers. (0,1) is the unused glTF
// coordinate. The transition is on the long shared floor and ceiling at the entry.
export function applyKitchenLight(mat: THREE.MeshStandardMaterial, atlas: THREE.Texture) {
  const previous = mat.onBeforeCompile
  const key = mat.customProgramCacheKey()
  mat.customProgramCacheKey = () => 'kitchen-' + mat.name + '-' + key
  mat.onBeforeCompile = (shader, renderer) => {
    previous.call(mat, shader, renderer)
    shader.uniforms.kitchenBake = { value: atlas }
    shader.vertexShader =
      `#ifndef USE_UV1
      attribute vec2 uv1;
      #endif
      varying vec3 kitchenUV;
    ` +
      shader.vertexShader.replace(
        '#include <worldpos_vertex>',
        `
      #include <worldpos_vertex>
      float north = -(modelMatrix * vec4(transformed,1.)).z;
      kitchenUV = vec3(uv1, step(.001,uv1.x)*smoothstep(.7,2.1,north));
    `,
      )
    const roughness = { Oak: 0.42, 'Oiled teak': 0.48, Cotton: 0.94, Weave: 0.95 }[mat.name]
    if (roughness !== undefined) {
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <roughnessmap_fragment>',
        `#include <roughnessmap_fragment>
         roughnessFactor = mix(roughnessFactor, ${roughness}, kitchenUV.z);`,
      )
    }
    // Suppress overlapping spot diffuse only on baked receivers. Keep specular and the sun.
    const lights = THREE.ShaderChunk.lights_fragment_begin.replace(
      '#if ( NUM_DIR_LIGHTS > 0 )',
      'reflectedLight.directDiffuse *= 1. - kitchenUV.z;\n#if ( NUM_DIR_LIGHTS > 0 )',
    )
    shader.fragmentShader =
      'uniform sampler2D kitchenBake; varying vec3 kitchenUV;\n' +
      shader.fragmentShader.replace('#include <lights_fragment_begin>', lights).replace(
        '#include <aomap_fragment>',
        `
        #include <aomap_fragment>
        // The atlas stores linear incident diffuse light scaled down by three.
        vec3 fill = texture2D(kitchenBake,kitchenUV.xy).rgb * 3.;
        float brightness = dot(fill,vec3(.2126,.7152,.0722));
        fill = mix(vec3(brightness),fill,.48);
        // Preserve a cool toe in the deepest recesses and tame the bright worktop.
        vec3 ambient = vec3(.085,.1,.126) + fill * .92 / (1. + .22*brightness);
        ${mat.name === 'Limewash' ? 'ambient *= vec3(1.075,1.025,1.);' : ''}
        ${mat.name === 'Marine paint' ? 'ambient *= vec3(1.12,1.25,1.39);' : ''}
        ${mat.name === 'Oak' ? 'if (floorPosition.y < .03) ambient = mix(ambient,vec3(.19),.19);' : ''}
        reflectedLight.indirectDiffuse = mix(reflectedLight.indirectDiffuse, diffuseColor.rgb*ambient, kitchenUV.z);
      `,
      )
  }
}
