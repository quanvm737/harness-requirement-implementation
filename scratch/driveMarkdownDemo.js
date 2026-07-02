/**
 * Automated Driver Script for Markdown Context Extraction.
 * Simulates AI responses to generate requirements from a Markdown file input.
 */

import { spawn } from 'child_process';
import readline from 'readline';

const extractedContext = {
  projectIdentity: {
    name: "SmartDorm",
    domain: "Education / Facility Management",
    type: "new",
    description: "Hệ thống quản lý ký túc xá thông minh cho các trường Đại học, tích hợp khóa vân tay và báo cáo sự cố trực tuyến."
  },
  businessProblem: {
    currentPainPoints: [
      "Đăng ký phòng và đóng phí thủ công bằng giấy tờ tốn thời gian.",
      "Ban quản lý khó kiểm soát sinh viên ra vào sau 23:00 đêm.",
      "Sinh viên thường xuyên quên chìa khóa phòng cơ học."
    ],
    impactedParties: [
      "Sinh viên ký túc xá",
      "Ban quản lý ký túc xá",
      "Phụ huynh học sinh"
    ],
    businessOpportunity: "Số hóa quy trình đăng ký, tự động hóa an ninh bằng khóa vân tay và tự động điều phối sửa chữa cơ sở vật chất."
  },
  stakeholders: [
    {
      name: "Trưởng ban Quản lý KTX",
      role: "Project Sponsor",
      interest: "Giám sát an ninh toàn khu và quản lý tài chính",
      influence: "High"
    }
  ],
  scope: {
    inScope: [
      "Xét duyệt phòng trực tuyến",
      "Mở khóa phòng bằng vân tay/thẻ sinh viên",
      "Gửi thông báo vi phạm giờ giới nghiêm",
      "Báo cáo sự cố cơ sở vật chất trực tuyến"
    ],
    outOfScope: [
      "Quản lý các quán ăn, dịch vụ thương mại trong KTX",
      "Tích hợp điểm thi và lịch học của sinh viên"
    ]
  },
  userRoles: [
    {
      role: "Sinh viên",
      description: "Đăng ký phòng, mở khóa phòng bằng vân tay, báo cáo hỏng hóc thiết bị trong phòng.",
      keyJourneys: [
        "Đăng ký phòng đầu kỳ",
        "Mở cửa phòng bằng vân tay",
        "Gửi yêu cầu sửa bóng đèn hỏng"
      ]
    }
  ],
  businessRules: [
    {
      id: "BR-001",
      name: "Quy tắc giờ giới nghiêm",
      description: "Sinh viên check-in sau 23:00 đêm shall bị hệ thống đánh dấu đi muộn và gửi thông báo cho ban quản lý.",
      ruleType: "Action Enabler"
    }
  ],
  constraints: {
    technical: [
      "Backend chạy trên Node.js"
    ],
    business: [
      "Ngân sách phát triển dưới 300 triệu VND"
    ],
    regulatory: [
      "Bảo mật thông tin sinh viên theo luật định"
    ]
  },
  risks: [
    {
      id: "RISK-001",
      description: "Mất điện toàn khu khiến khóa vân tay không hoạt động",
      probability: "Low",
      impact: "High",
      mitigation: "Khóa phòng phải có bộ lưu điện dự phòng (UPS) và cơ chế mở bằng khóa cơ dự phòng khẩn cấp."
    }
  ]
};

const responses = {
  // BRD
  'Vision and Objectives': {
    vision: "Hiện đại hóa và nâng cao mức độ an toàn cho môi trường sống ký túc xá.",
    strategicAlignment: "Chuyển đổi số quản lý cơ sở vật chất của trường Đại học.",
    objectives: [
      {
        id: "OBJ-001",
        title: "Tự động hóa điểm danh giới nghiêm",
        description: "Ghi nhận 100% lượt sinh viên ra vào sau 23:00 và gửi cảnh báo tự động.",
        successCriteria: "Không bỏ sót trường hợp sinh viên đi muộn."
      }
    ],
    kpis: ["Thời gian xử lý yêu cầu sửa chữa cơ sở vật chất giảm từ 3 ngày xuống dưới 24 giờ."]
  },
  'Problem Statement': {
    currentState: "Việc quản lý ra vào, chìa khóa phòng và sửa chữa hỏng hóc hiện tại làm thủ công hoàn toàn trên sổ sách.",
    painPoints: ["Mất chìa khóa cơ học thường xuyên.", "Không kiểm soát được giờ giới nghiêm.", "Trễ nải trong sửa chữa điện nước."],
    impact: "An ninh lỏng lẻo, sinh viên không hài lòng, cơ sở vật chất xuống cấp nhanh chóng.",
    desiredState: "Khu nội trú thông minh vận hành tự động, báo cáo tức thời qua App di động.",
    gapAnalysis: "Lắp đặt khóa cửa điện tử tích hợp mạng, xây dựng module ticket sửa chữa tự động điều phối."
  },
  'Stakeholder Register': [
    {
      name: "Trưởng Ban KTX",
      role: "Sponsor",
      interest: "An ninh và chi phí bảo trì",
      influence: "High",
      expectations: "Giao diện báo cáo trực quan, tối ưu hóa quy trình điều phối.",
      communication: "Báo cáo tuần qua Dashboard"
    }
  ],
  'Scope and Capabilities': {
    inScope: ["Đăng ký phòng trực tuyến", "Mở khóa bằng vân tay", "Thông báo giờ giới nghiêm"],
    outOfScope: ["Hệ thống tin tức trường học"],
    keyCapabilities: ["Mở khóa trong 0.5s", "Tự động phân phối ticket sửa chữa theo ca trực"],
    systemBoundaries: "Phần cứng IoT tại cửa và phần mềm quản trị tập trung.",
    interfaces: ["Tích hợp cơ sở dữ liệu sinh viên của nhà trường"]
  },
  'Business Rules': [
    {
      id: "BR-001",
      name: "Quy tắc giờ giới nghiêm",
      description: "Sinh viên check-in sau 23:00 đêm shall bị hệ thống đánh dấu đi muộn và gửi thông báo cho ban quản lý.",
      ruleType: "Action Enabler",
      source: "Nội quy ký túc xá Đại học",
      enforcement: "Mandatory"
    }
  ],
  'Constraints and Assumptions': {
    constraints: {
      technical: ["Backend chạy trên Node.js"],
      business: ["Ngân sách dưới 300 triệu VND"],
      timeline: ["Hoàn thành trong 4 tháng"],
      regulatory: ["Bảo mật thông tin sinh viên theo luật định"]
    },
    assumptions: {
      business: ["Sinh viên tự nguyện cung cấp vân tay"],
      technical: ["Wifi phủ sóng hành lang ổn định"],
      resources: ["Đội ngũ kỹ thuật viên có sẵn phục vụ sửa chữa"]
    },
    dependencies: ["Hệ thống điện lưới trường học"]
  },
  'Risks and Issues': {
    risks: [
      {
        id: "RISK-001",
        description: "Mất điện toàn khu khiến khóa vân tay không hoạt động",
        probability: "Low",
        impact: "High",
        mitigation: "Khóa phòng phải có bộ lưu điện dự phòng (UPS) và cơ chế mở bằng khóa cơ dự phòng khẩn cấp.",
        owner: "Đội Vận hành Kỹ thuật"
      }
    ],
    issues: [
      {
        id: "ISSUE-001",
        description: "Đầu đọc vân tay bị mờ hoặc xước do tác động môi trường",
        severity: "Medium",
        status: "Open",
        resolution: "Sử dụng đầu đọc chuẩn công nghiệp chống nước IP65 và bảo trì định kỳ hàng tháng"
      }
    ]
  },
  'Stakeholder Requirements': [
    {
      id: "SR-001",
      title: "Mở khóa từ xa trong trường hợp khẩn cấp",
      description: "Ban quản lý shall có khả năng mở khóa bất kỳ phòng nào từ xa trong tình huống khẩn cấp (hỏa hoạn, tai nạn).",
      sourceStakeholder: "Trưởng ban Quản lý KTX",
      priority: "Must",
      status: "Proposed",
      rationale: "Đảm bảo an toàn tính mạng cho sinh viên khi xảy ra sự cố."
    }
  ],

  // PRD
  'Product Features': [
    {
      id: "FEAT-001",
      title: "Mở cửa bằng sinh trắc học",
      description: "Cửa phòng shall mở trong vòng dưới 1 giây sau khi sinh viên xác thực vân tay thành công.",
      priority: "Must",
      rationale: "Giải quyết vấn đề sinh viên quên hoặc mất chìa khóa cơ học.",
      source: "SR-001",
      verificationMethod: "Test",
      tracesFrom: ["SR-001"]
    }
  ],
  'User Stories & Use Cases': [
    {
      id: "US-001",
      role: "Sinh viên",
      story: "As a Sinh viên, I want to quét vân tay tại cửa, so that tôi có thể vào phòng mà không cần chìa khóa.",
      preconditions: "Sinh viên đã đăng ký vân tay với ban quản lý.",
      mainFlow: [
        "1. Sinh viên đặt ngón tay lên đầu đọc vân tay.",
        "2. Đầu đọc quét và đối sánh dữ liệu.",
        "3. Đèn chuyển sang màu xanh lá và chốt cửa tự động mở.",
        "4. Sinh viên đẩy cửa bước vào."
      ],
      alternativeFlows: [],
      exceptionFlows: [],
      postconditions: "Cửa tự động khóa lại sau 5 giây.",
      tracesFrom: ["FEAT-001"]
    }
  ],
  'UI/UX Requirements': {
    personas: [
      {
        name: "Nguyễn Văn Sinh",
        role: "Sinh viên nội trú",
        needs: ["Quét vân tay nhanh chóng, nhạy"],
        painPoints: ["Ngón tay bị ướt khi đi mưa khó quét"]
      }
    ],
    userJourneys: ["Sinh viên đi học về -> Quét vân tay -> Cửa mở -> Vào phòng"],
    screenList: ["Giao diện quản lý ticket sửa chữa trên Web", "App đăng ký phòng của sinh viên"],
    navigationFlow: "Đăng nhập -> Gửi Ticket -> Theo dõi trạng thái",
    accessibility: ["Hỗ trợ giọng nói thông báo trạng thái khóa cửa cho người khiếm thị"]
  },
  'Acceptance Criteria': [
    {
      id: "AC-001",
      storyRef: "US-001",
      criteria: "Given sinh viên đã đăng ký vân tay, When sinh viên quét vân tay hợp lệ, Then khóa cửa mở trong vòng tối đa 1.0 giây.",
      expectedResult: "Cửa mở ra và ghi nhận log vào database."
    }
  ],

  // SAD
  'System Overview': {
    vision: "Hệ thống SmartDorm kết nối các thiết bị IoT khóa cửa biên với server quản trị trung tâm thông qua mạng LAN nội bộ bảo mật.",
    style: "Client-Server / IoT Edge Controller",
    techStack: {
      frontend: ["React.js"],
      backend: ["Node.js"],
      database: ["PostgreSQL"],
      infra: ["Raspberry Pi Edge Gateway", "Docker"]
    },
    c4Context: {
      description: "Sơ đồ kết nối giữa thiết bị khóa thông minh Smart Lock và máy chủ quản trị.",
      externalSystems: []
    },
    c4Containers: [
      {
        name: "Edge Gateway Controller",
        technology: "Python / Raspberry Pi",
        description: "Kết nối trực tiếp các đầu đọc vân tay tại hành lang và điều khiển rơ-le khóa cửa.",
        responsibility: "Xử lý kiểm soát truy cập offline"
      }
    ]
  },
  'Component Design': {
    components: [
      {
        id: "COMP-001",
        name: "LockController",
        containerRef: "Edge Gateway Controller",
        responsibility: "Điều khiển tín hiệu phần cứng mở khóa cửa khi nhận tín hiệu vân tay hợp lệ.",
        tracesFrom: ["FEAT-001", "US-001"]
      }
    ],
    patterns: ["Event-Driven Pattern"]
  },
  'Data Architecture': {
    dbType: "Relational",
    entities: [
      {
        name: "fingerprints",
        description: "Lưu trữ mã hash mẫu vân tay của sinh viên",
        attributes: [
          { name: "id", dataType: "INT", constraints: ["PK"] },
          { name: "hash", dataType: "TEXT", constraints: ["Not Null"] }
        ]
      }
    ],
    dataFlows: ["Vân tay -> Quét hash -> Đối sánh -> Gửi tín hiệu mở cửa"],
    security: "Không lưu hình ảnh vân tay gốc, chỉ lưu mã hash băm bảo mật một chiều."
  },
  'Integration & API Design': {
    protocol: "gRPC",
    endpoints: [
      {
        id: "API-001",
        method: "POST",
        path: "/LockService/OpenDoor",
        description: "Lệnh RPC yêu cầu mở khóa cửa phòng cụ thể từ server trung tâm.",
        componentRef: "COMP-001"
      }
    ],
    auth: "mTLS giữa Edge Gateway và API Server"
  },
  'Deployment View': {
    model: "On-Premise",
    environments: [
      {
        name: "Local Production",
        infraDescription: "Máy chủ đặt tại phòng máy tính của trường và các Edge Gateway kết nối LAN",
        containersDeployed: ["Edge Gateway Controller"]
      }
    ],
    backupRecovery: "Sao lưu offline tự động hàng tuần vào thiết bị lưu trữ NAS"
  },
  'Architecture Decisions (ADR)': [
    {
      id: "ADR-001",
      title: "Lưu trữ dữ liệu vân tay dạng Hash tại Edge Gateway",
      status: "Accepted",
      context: "Đảm bảo hệ thống vẫn có thể mở cửa khi mất kết nối mạng với máy chủ trung tâm.",
      decision: "Lưu cơ sở dữ liệu xác thực cục bộ (hash vân tay) tại Edge Gateway của từng tầng.",
      consequences: "Sinh viên vẫn có thể vào phòng khi mất mạng, đồng thời bảo mật thông tin sinh trắc học."
    }
  ],

  // Quality check report
  'quality-check': {
    summary: "Hệ thống yêu cầu SmartDorm đạt tiêu chuẩn chất lượng cao. Các liên kết ngược/xuôi được thiết lập hoàn hảo.",
    score: 1.0,
    findings: []
  }
};

async function run() {
  console.log("🚀 Starting SmartDorm Markdown Context Extraction & Requirement pipeline...");

  // Spawn index.js in stdin mode, passing the markdown file as context!
  const child = spawn('node', [
    'index.js',
    '--mode', 'stdin',
    '--context', './examples/sample-project.md',
    '--project', 'SmartDorm'
  ], {
    stdio: ['pipe', 'pipe', 'pipe']
  });

  const rlOut = readline.createInterface({ input: child.stdout });
  const rlErr = readline.createInterface({ input: child.stderr });

  rlErr.on('line', (line) => {
    const trimmed = line.trim();
    if (!trimmed) return;

    try {
      const msg = JSON.parse(trimmed);
      console.log(`[Harness Request] Stage: \x1b[36m${msg.stage || 'Prompt'}\x1b[0m, Message: ${msg.message || ''}`);

      if (msg.status === 'need_input') {
        if (msg.stage === 'project-setup') {
          const response = {
            action: 'next',
            data: {
              projectOverview: {
                name: "SmartDorm",
                domain: "Education / Facility Management",
                type: "new",
                description: "Hệ thống quản lý ký túc xá thông minh cho các trường Đại học, tích hợp khóa vân tay và báo cáo sự cố trực tuyến."
              },
              members: [
                {
                  name: "Nguyễn Văn A",
                  role: "PM",
                  organization: "SmartDorm Group",
                  raci: "Accountable",
                  approvalAuthority: true
                }
              ]
            }
          };
          console.log(`[Driver responds] Sending projectSetup payload...`);
          child.stdin.write(JSON.stringify(response) + '\n');
        } else if (msg.stage === 'context-extraction') {
          console.log(`[Driver responds] Extracted JSON context from Markdown successfully! Sending...`);
          child.stdin.write(JSON.stringify({ action: 'next', data: extractedContext }) + '\n');
        }
      } else if (msg.type === 'prompt') {
        const id = msg.id;
        const systemPrompt = msg.messages[0].content;
        const userPrompt = msg.messages[1].content;

        let foundKey = null;
        for (const key of Object.keys(responses)) {
          if (systemPrompt.includes(key) || userPrompt.includes(key)) {
            foundKey = key;
            break;
          }
        }

        if (foundKey) {
          console.log(`[Driver responds] Generating structured reply for: \x1b[32m${foundKey}\x1b[0m (ID: ${id})`);
          const reply = {
            id: id,
            type: 'response',
            content: JSON.stringify(responses[foundKey]),
            metadata: null
          };
          child.stdin.write(JSON.stringify(reply) + '\n');
        } else {
          if (systemPrompt.includes("analyze a raw project description") || systemPrompt.includes("contextExtractor")) {
            console.log(`[Driver responds] Extracted JSON context from Markdown successfully! Sending... (ID: ${id})`);
            const reply = {
              id: id,
              type: 'response',
              content: JSON.stringify(extractedContext),
              metadata: null
            };
            child.stdin.write(JSON.stringify(reply) + '\n');
          } else if (systemPrompt.includes("quality criteria") || systemPrompt.includes("Quality Check")) {
            console.log(`[Driver responds] Generating quality audit report...`);
            const reply = {
              id: id,
              type: 'response',
              content: JSON.stringify(responses['quality-check']),
              metadata: null
            };
            child.stdin.write(JSON.stringify(reply) + '\n');
          } else {
            console.warn(`[Driver warning] Unhandled prompt for: ${msg.messages[0].content.substring(0, 100)}`);
          }
        }
      }
    } catch (err) {
      console.log(`[stderr raw]: ${trimmed}`);
    }
  });

  rlOut.on('line', (line) => {
    console.log(`[Harness stdout]: ${line}`);
  });

  child.on('exit', (code) => {
    console.log(`\n=== Pipeline Exit. Code: ${code} ===`);
    if (code === 0) {
      console.log("\n🎉 Markdown Context Elicitation Demo completed successfully!");
      console.log("Documents generated in output/ directory:");
      console.log("  - SmartDorm_BRD.md");
      console.log("  - SmartDorm_PRD.md");
      console.log("  - SmartDorm_SAD.md");
      console.log("  - SmartDorm_QualityReport.md");
      console.log("  - SmartDorm_TraceabilityMatrix.md");
      console.log("  - SmartDorm_data.json");
    }
  });
}

run();
