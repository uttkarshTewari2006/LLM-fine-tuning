resource "kubernetes_namespace" "llama_platform" {
  metadata {
    name = var.namespace
    labels = {
      app = "llama-platform"
    }
  }
}

