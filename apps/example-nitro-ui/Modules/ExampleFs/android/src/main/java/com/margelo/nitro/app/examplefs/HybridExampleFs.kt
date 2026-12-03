package com.margelo.nitro.app.examplefs

class HybridExampleFs : HybridExampleFsSpec() {
  override fun getTempDirectory(): String {
    val dir = System.getProperty("java.io.tmpdir") ?: "/data/local/tmp"
    return dir.trimEnd('/')
  }

  companion object : HybridExampleFsSpec.Companion {
    override fun constructor() = HybridExampleFs()
  }
}
