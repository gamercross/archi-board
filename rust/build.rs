// 엔진(engine/v1/board.js)의 MODEL 표(종류 · 관계)를 지을 때 떼어 ab에 넣는다.
// export.mjs · import-archimate.mjs가 같은 자리를 읽으니, 엔진의 표가 바뀌면 ab를 다시 지어 함께 낸다.
use std::path::Path;

fn main() {
    let p = Path::new(env!("CARGO_MANIFEST_DIR")).join("../engine/v1/board.js");
    println!("cargo:rerun-if-changed={}", p.display());
    let s = std::fs::read_to_string(&p).expect("engine/v1/board.js를 읽지 못했다");
    let a = s.find("/*MODEL-START*/").expect("MODEL-START가 없다") + "/*MODEL-START*/".len();
    let b = a + s[a..].find("/*MODEL-END*/").expect("MODEL-END가 없다");
    let out = Path::new(&std::env::var("OUT_DIR").unwrap()).join("model.js");
    std::fs::write(out, &s[a..b]).unwrap();
}
