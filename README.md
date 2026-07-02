# ⚡ VoiceOps AI

> Voice-controlled AWS infrastructure management — speak to your cloud, right from VS Code.

```
 You: "Show idle EC2 instances"
 AI : Found 2 idle instances — potential savings of $46/month
 🔊  "Found two idle EC2 instances with estimated monthly savings of forty-six dollars."

 You: "Disable port 80"
 AI : [RISK: HIGH] Found sg-web-prod — HTTP traffic will stop. Proceed?
 You: "Yes"
 AI : Port 80 disabled ✅
```

---

## Architecture

```
VS Code Extension (TypeScript)
  └── Webview (chat + voice UI)
        │ HTTP
        ▼
FastAPI Backend (Python)
  ├── IntentAgent   → Amazon Bedrock (Claude) — classifies intent + risk
  ├── AWSAgent      → routes to EC2 / Security Group / Cost modules
  ├── Transcribe    → Amazon Transcribe or OpenAI Whisper
  └── Polly         → Amazon Polly (neural TTS)
```

---

## MVP Operations

### Read (no confirmation needed)
| Command | Intent |
|---|---|
| "Show idle EC2 instances" | `LIST_EC2` |
| "Show all EC2" | `LIST_EC2` |
| "Show EBS volumes" | `LIST_EBS` |
| "Show unattached EBS" | `LIST_EBS` |
| "Show security groups" | `LIST_SECURITY_GROUPS` |
| "Show cost report" | `COST_REPORT` |

### Write (confirmation required)
| Command | Intent | Risk |
|---|---|---|
| "Stop i-1234567890abcdef0" | `STOP_EC2` | HIGH |
| "Start i-1234567890abcdef0" | `START_EC2` | MEDIUM |
| "Disable port 80" | `DISABLE_PORT` | HIGH |
| "Open port 443 from 0.0.0.0/0 on sg-abc123" | `ADD_SG_RULE` | MEDIUM |

---

## Setup

### Prerequisites
- Python 3.11+
- Node.js 18+
- AWS CLI configured (`aws configure`)
- AWS permissions: `ec2:*`, `ce:GetCostAndUsage`, `bedrock:InvokeModel`, `polly:SynthesizeSpeech`, `transcribe:*`

### Backend

```bash
cd backend
cp .env.example .env
# Edit .env with your AWS region and settings

pip install -r requirements.txt
uvicorn app:app --reload --port 8000
```

Or simply:
```bash
chmod +x start.sh
./start.sh
```

### Docker

```bash
docker compose up --build
```

This starts the backend container on `http://localhost:8000`.

If you need to use AWS credentials from your host, make sure your shell has them set or use the AWS CLI config.

### Web UI

The backend also serves a lightweight browser-based chat/voice UI at `http://localhost:8000/` —
no VS Code required. It supports the same text/voice chat, streaming responses, and TTS playback
as the extension. Good for quick use or headless/server deployments; use the VS Code extension
below if you want it embedded in your editor.

### VS Code Extension

```bash
cd frontend/vscode-extension
npm install
npm run compile

# In VS Code: press F5 to launch Extension Development Host
# Or: Ctrl+Shift+P → "VoiceOps AI: Open Chat"
# Shortcut: Ctrl+Shift+V
```

---

## Configuration

| Variable | Default | Description |
|---|---|---|
| `AWS_DEFAULT_REGION` | `us-east-1` | AWS region |
| `TRANSCRIPTION_BACKEND` | `transcribe` | `transcribe` / `whisper` / `mock` |
| `VOICEOPS_AUDIO_BUCKET` | — | S3 bucket for Transcribe (required if backend=transcribe) |
| `OPENAI_API_KEY` | — | Required if backend=whisper |
| `TTS_ENABLED` | `true` | Enable Amazon Polly voice responses |
| `POLLY_VOICE_ID` | `Joanna` | Polly neural voice |

### Transcription backend options

**Amazon Transcribe** (default): Best for production. Requires an S3 bucket.
```
TRANSCRIPTION_BACKEND=transcribe
VOICEOPS_AUDIO_BUCKET=my-voiceops-bucket
```

**OpenAI Whisper**: Faster, no S3 needed.
```
TRANSCRIPTION_BACKEND=whisper
OPENAI_API_KEY=sk-...
```

**Mock** (local dev, no AWS needed for transcription):
```
TRANSCRIPTION_BACKEND=mock
```

---

## Required IAM Permissions

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "ec2:DescribeInstances",
        "ec2:DescribeVolumes",
        "ec2:DescribeSecurityGroups",
        "ec2:StopInstances",
        "ec2:StartInstances",
        "ec2:RunInstances",
        "ec2:TerminateInstances",
        "ec2:RevokeSecurityGroupIngress",
        "ec2:AuthorizeSecurityGroupIngress",
        "ec2:CreateSecurityGroup",
        "ec2:CreateVpc",
        "ec2:DeleteVpc",
        "ec2:DescribeVpcs",
        "ec2:ModifyVpcAttribute",
        "ec2:CreateSubnet",
        "ec2:DeleteSubnet",
        "ec2:DescribeSubnets",
        "ec2:ModifySubnetAttribute",
        "ec2:CreateInternetGateway",
        "ec2:DeleteInternetGateway",
        "ec2:AttachInternetGateway",
        "ec2:DetachInternetGateway",
        "ec2:DescribeInternetGateways",
        "ec2:CreateRouteTable",
        "ec2:DeleteRouteTable",
        "ec2:CreateRoute",
        "ec2:AssociateRouteTable",
        "ec2:DisassociateRouteTable",
        "ec2:DescribeRouteTables",
        "ec2:DescribeAvailabilityZones",
        "ec2:CreateTags",
        "cloudwatch:GetMetricStatistics",
        "ce:GetCostAndUsage",
        "bedrock:InvokeModel",
        "polly:SynthesizeSpeech",
        "transcribe:StartTranscriptionJob",
        "transcribe:GetTranscriptionJob",
        "ecr:CreateRepository",
        "ecr:DescribeRepositories",
        "ecr:DescribeImages",
        "eks:ListClusters",
        "eks:DescribeCluster",
        "eks:ListNodegroups",
        "s3:ListAllMyBuckets",
        "s3:GetBucketLocation",
        "s3:ListBucket",
        "s3:GetBucketPolicyStatus",
        "s3:GetPublicAccessBlock",
        "s3:CreateBucket",
        "s3:DeleteBucket",
        "s3:PutObject",
        "s3:GetObject",
        "s3:DeleteObject",
        "iam:ListUsers",
        "iam:GetUser",
        "iam:ListGroupsForUser",
        "iam:ListAttachedUserPolicies",
        "iam:ListUserPolicies",
        "iam:ListAccessKeys",
        "iam:GetAccessKeyLastUsed",
        "iam:ListMFADevices",
        "iam:GetLoginProfile",
        "iam:ListRoles",
        "iam:ListAttachedRolePolicies",
        "iam:ListGroups",
        "iam:ListAttachedGroupPolicies",
        "iam:GetGroup",
        "iam:ListPolicies",
        "iam:GetAccountSummary",
        "iam:CreateUser",
        "iam:DeleteUser",
        "iam:DeleteAccessKey",
        "iam:DetachUserPolicy",
        "iam:DeleteUserPolicy",
        "iam:RemoveUserFromGroup",
        "iam:DeleteLoginProfile",
        "iam:AddUserToGroup",
        "rds:DescribeDBInstances",
        "rds:CreateDBSnapshot",
        "rds:StopDBInstance",
        "rds:StartDBInstance"
      ],
      "Resource": "*"
    }
  ]
}
```

---

## Project Structure

```
voiceops-ai/
├── start.sh
├── frontend/
│   └── vscode-extension/
│       ├── package.json
│       ├── tsconfig.json
│       └── src/
│           ├── extension.ts      # Entry point, registers commands
│           └── chatPanel.ts      # Webview UI + backend HTTP client
└── backend/
    ├── app.py                    # FastAPI routes: /chat /confirm /transcribe /audio
    ├── requirements.txt
    ├── .env.example
    ├── agents/
    │   ├── intent_agent.py       # Bedrock → structured intent + risk
    │   └── aws_agent.py          # Routes intent → service modules
    ├── aws/
    │   ├── ec2.py                # EC2 instances + EBS volumes
    │   ├── security_group.py     # Security group rules
    │   └── cost.py               # Cost Explorer reports
    ├── llm/
    │   └── bedrock.py            # Async Bedrock client
    └── voice/
        ├── transcribe.py         # Audio → text (Transcribe / Whisper / mock)
        └── polly.py              # Text → speech (Amazon Polly)
```

---

## Roadmap

- [ ] Multi-region support
- [ ] ECS / Lambda / S3 operations
- [ ] Slack / Teams notification on write operations
- [ ] Audit log to DynamoDB
- [ ] Scheduled idle resource reports
- [ ] RDS operations (future)
