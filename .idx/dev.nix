# Firebase Studio (Project IDX) Workspace Configuration
# Open this repository in https://studio.firebase.google.com to preview, query 6M CIGs, and deploy directly.
{ pkgs, ... }: {
  channel = "stable-24.05";
  packages = [
    pkgs.nodejs_20
    pkgs.python312
    pkgs.sqlite
    pkgs.nodePackages.firebase-tools
  ];
  env = {};
  idx = {
    extensions = [];
    previews = {
      enable = true;
      previews = {
        web = {
          command = ["python3" "-m" "http.server" "$PORT" "--directory" "app"];
          manager = "web";
        };
      };
    };
  };
}
