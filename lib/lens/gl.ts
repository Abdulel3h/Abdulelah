/** The little of WebGL2 the lens needs: programs that compile off to one side, textures, targets. */

export type Program = {
  use: () => void;
  at: (name: string) => WebGLUniformLocation | null;
  /** False while the driver is still compiling; throws if the shader is wrong. */
  ready: () => boolean;
  dispose: () => void;
};

export type Texture = WebGLTexture;
export type Target = { texture: WebGLTexture; frame: WebGLFramebuffer; width: number; height: number };

const VERTEX = `#version 300 es
out vec2 vUv;
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);vUv=p;gl_Position=vec4(p*2.-1.,0.,1.);}`;

export function program(gl: WebGL2RenderingContext, fragment: string): Program {
  const parallel = gl.getExtension("KHR_parallel_shader_compile");
  const made = gl.createProgram()!;
  const shaders = ([
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, fragment]
  ] as [number, string][]).map(([type, source]) => {
    const shader = gl.createShader(type)!;

    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(made, shader);

    return shader;
  });
  const places: Record<string, WebGLUniformLocation | null> = {};
  let checked = false;

  gl.linkProgram(made);

  return {
    use: () => gl.useProgram(made),
    at(name) {
      if (!(name in places)) places[name] = gl.getUniformLocation(made, name);

      return places[name];
    },
    ready() {
      if (checked) return true;
      if (parallel && !gl.getProgramParameter(made, parallel.COMPLETION_STATUS_KHR)) return false;

      if (!gl.getProgramParameter(made, gl.LINK_STATUS)) {
        throw new Error(`lens: ${shaders.map((shader) => gl.getShaderInfoLog(shader)).join(" ")} ${gl.getProgramInfoLog(made)}`);
      }

      checked = true;

      return true;
    },
    dispose() {
      shaders.forEach((shader) => gl.deleteShader(shader));
      gl.deleteProgram(made);
    }
  };
}

export function texture(
  gl: WebGL2RenderingContext,
  width: number,
  height: number,
  [inside, format, type]: [number, number, number],
  data: ArrayBufferView | null,
  { smooth = true, repeat = false } = {}
): Texture {
  const made = gl.createTexture()!;
  const filter = smooth ? gl.LINEAR : gl.NEAREST;
  const edge = repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE;

  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, made);
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  gl.texImage2D(gl.TEXTURE_2D, 0, inside, width, height, 0, format, type, data);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, edge);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, edge);

  return made;
}

/** A photograph, or the frame a clip stands at. The first row is its top. */
export function picture(gl: WebGL2RenderingContext, source: TexImageSource, into: Texture | null, still: boolean): Texture {
  const made = into ?? gl.createTexture()!;

  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, made);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, source);

  if (!into) {
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, still ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  }
  if (still) gl.generateMipmap(gl.TEXTURE_2D);

  return made;
}

export function target(gl: WebGL2RenderingContext, width: number, height: number): Target {
  const picture = texture(gl, width, height, [gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT], null);
  const frame = gl.createFramebuffer()!;

  gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, picture, 0);

  if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) throw new Error("lens: no render target");

  return { texture: picture, frame, width, height };
}

export function drop(gl: WebGL2RenderingContext, made: Target | null) {
  if (!made) return;

  gl.deleteTexture(made.texture);
  gl.deleteFramebuffer(made.frame);
}

export function bind(gl: WebGL2RenderingContext, place: WebGLUniformLocation | null, picture: Texture, unit: number) {
  gl.activeTexture(gl.TEXTURE0 + unit);
  gl.bindTexture(gl.TEXTURE_2D, picture);
  gl.uniform1i(place, unit);
}
