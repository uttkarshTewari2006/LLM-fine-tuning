variable "cluster_name" {
  description = "Friendly name for the target cluster."
  type        = string
}

variable "namespace" {
  description = "Namespace for the platform workloads."
  type        = string
  default     = "llama-platform"
}

variable "kube_host" {
  description = "Kubernetes API server URL."
  type        = string
}

variable "kube_token" {
  description = "Kubernetes API bearer token."
  type        = string
  sensitive   = true
}

variable "kube_cluster_ca_certificate" {
  description = "Base64-encoded Kubernetes cluster CA certificate."
  type        = string
  sensitive   = true
}

