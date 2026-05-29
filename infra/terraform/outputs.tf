output "cluster_name" {
  value = var.cluster_name
}

output "namespace" {
  value = kubernetes_namespace.llama_platform.metadata[0].name
}

