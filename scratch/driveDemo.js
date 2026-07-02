/**
 * Automated Driver Script for Demonstration.
 * Spawns index.js in stdin mode and automatically responds to all schemas/prompts.
 * Runs the entire 7-stage pipeline in seconds.
 */

import { spawn } from 'child_process';
import readline from 'readline';

const context = {
  projectIdentity: {
    name: "HESD Attendance System",
    domain: "Education / HR",
    type: "new",
    description: "Hệ thống quản lý điểm danh và chấm công thông minh cho trường học, tích hợp RFID và nhận diện khuôn mặt."
  },
  businessProblem: {
    currentPainPoints: [
      "Điểm danh thủ công bằng giấy tốn thời gian và dễ sai sót.",
      "Không có dữ liệu thời gian thực cho phụ huynh và nhà trường.",
      "Tình trạng điểm danh hộ diễn ra phổ biến."
    ],
    impactedParties: [
      "Học sinh",
      "Giáo viên chủ nhiệm",
      "Phụ huynh",
      "Ban giám hiệu"
    ],
    "businessOpportunity": "Số hóa toàn bộ quy trình điểm danh học sinh, giảm 95% thời gian thủ công và cung cấp dữ liệu tức thì cho phụ huynh."
  },
  stakeholders: [
    {
      name: "Hiệu Trưởng",
      role: "Project Sponsor",
      interest: "Giám sát chuyên cần toàn trường và báo cáo tổng quan",
      influence: "High"
    },
    {
      name: "Phụ Huynh Học Sinh",
      role: "End User",
      interest: "Nhận thông báo ngay khi học sinh vào/ra trường",
      influence: "Medium"
    }
  ],
  scope: {
    inScope: [
      "Cổng điểm danh tự động nhận diện RFID và Khuôn mặt",
      "Ứng dụng di động cho phụ huynh nhận thông báo",
      "Trang web quản trị cho giáo viên và nhà trường",
      "Báo cáo chuyên cần tự động"
    ],
    outOfScope: [
      "Hệ thống thanh toán học phí trực tuyến",
      "Hệ thống quản lý điểm thi"
    ]
  },
  userRoles: [
    {
      role: "Học sinh",
      description: "Thực hiện quẹt thẻ RFID hoặc đứng trước camera nhận diện để điểm danh khi vào/ra.",
      keyJourneys: [
        "Điểm danh đầu giờ sáng",
        "Điểm danh ra về"
      ]
    },
    {
      role: "Phụ huynh",
      description: "Theo dõi trạng thái điểm danh của con qua ứng dụng di động.",
      keyJourneys: [
        "Nhận thông báo điểm danh của con",
        "Xin nghỉ học trực tuyến"
      ]
    }
  ],
  businessRules: [
    {
      id: "BR-001",
      name: "Quy tắc giờ muộn",
      description: "Học sinh check-in sau 07:30 sáng shall được đánh dấu là đi muộn.",
      ruleType: "Computation"
    },
    {
      id: "BR-002",
      name: "Quy tắc gửi thông báo",
      description: "Hệ thống shall gửi thông báo điểm danh cho phụ huynh trong vòng tối đa 5 phút kể từ lúc học sinh check-in.",
      ruleType: "Action Enabler"
    }
  ],
  constraints: {
    technical: [
      "Hệ thống backend viết bằng Node.js",
      "Tương thích với đầu đọc RFID chuẩn ISO/IEC 14443"
    ],
    business: [
      "Hoàn thành triển khai trước kỳ học mới (tháng 9/2026)",
      "Ngân sách tối đa 500,000,000 VND"
    ],
    regulatory: [
      "Đảm bảo an toàn thông tin cá nhân học sinh theo Nghị định 13/2023/NĐ-CP"
    ]
  },
  risks: [
    {
      id: "RISK-001",
      description: "Đầu đọc RFID hoạt động không ổn định hoặc mất kết nối mạng tại cổng trường",
      probability: "Medium",
      impact: "High",
      mitigation: "Thiết lập chế độ offline cache lưu trữ lịch sử điểm danh tại cổng trường và đồng bộ ngay khi có mạng."
    }
  ]
};

// Response mapping for each section
const responses = {
  // BRD
  'Vision and Objectives': {
    vision: "Xây dựng môi trường học đường an toàn, hiện đại bằng cách số hóa quy trình điểm danh học sinh.",
    strategicAlignment: "Đồng hành cùng chương trình chuyển đổi số quốc gia trong giáo dục phổ thông.",
    objectives: [
      {
        id: "OBJ-001",
        title: "Giảm thời gian điểm danh",
        description: "Giảm thời gian điểm danh đầu giờ mỗi lớp từ 10 phút xuống còn dưới 1 phút trước ngày 15/09/2026.",
        successCriteria: "Thời gian điểm danh trung bình đo được dưới 1 phút."
      }
    ],
    kpis: [
      "Thời gian điểm danh trung bình tại cổng trường dưới 2 giây/học sinh",
      "Tỷ lệ gửi thông báo điểm danh thành công đến phụ huynh đạt 99.9%"
    ]
  },
  'Problem Statement': {
    currentState: "Quy trình điểm danh học sinh hiện tại được giáo viên thực hiện thủ công bằng sổ điểm danh giấy vào đầu mỗi tiết học, gây tốn trung bình 10 phút/tiết và không thể chia sẻ dữ liệu tức thời cho phụ huynh.",
    painPoints: [
      "Tốn thời gian giảng dạy của giáo viên (khoảng 10-15 phút đầu giờ).",
      "Phụ huynh không biết chính xác con mình có đến trường an toàn hay không.",
      "Học sinh có thể điểm danh hộ lẫn nhau mà không bị phát hiện."
    ],
    impact: "Giảm hiệu quả học tập do mất thời gian đầu giờ, tăng rủi ro an ninh học sinh, giáo viên mất nhiều thời gian tổng hợp báo cáo chuyên cần cuối tháng.",
    desiredState: "Quy trình điểm danh hoàn toàn tự động khi học sinh đi qua cổng trường, dữ liệu chuyên cần được cập nhật thời gian thực lên hệ thống quản trị và gửi thông báo tức thì đến ứng dụng của phụ huynh.",
    gapAnalysis: "Cần lắp đặt thiết bị đọc thẻ RFID và camera tại cổng trường, phát triển hệ thống phần mềm backend xử lý dữ liệu điểm danh, ứng dụng di động cho phụ huynh và cổng thông tin web cho giáo viên."
  },
  'Stakeholder Register': [
    {
      name: "Hiệu Trưởng",
      role: "Project Sponsor",
      interest: "Giám sát chuyên cần toàn trường và báo cáo tổng quan",
      influence: "High",
      expectations: "Báo cáo chính xác, nhanh chóng, hệ thống chạy ổn định.",
      communication: "Email báo cáo tuần / Họp giao ban định kỳ"
    },
    {
      name: "Phụ Huynh Học Sinh",
      role: "End User",
      interest: "Nhận thông báo ngay khi học sinh vào/ra trường",
      influence: "Medium",
      expectations: "Thông báo tức thời, không bị trễ hoặc sót.",
      communication: "Ứng dụng di động push notification"
    }
  ],
  'Scope and Capabilities': {
    inScope: [
      "Cổng điểm danh tự động nhận diện RFID và Khuôn mặt",
      "Ứng dụng di động cho phụ huynh nhận thông báo",
      "Trang web quản trị cho giáo viên và nhà trường",
      "Báo cáo chuyên cần tự động"
    ],
    outOfScope: [
      "Hệ thống thanh toán học phí trực tuyến",
      "Hệ thống quản lý điểm thi"
    ],
    keyCapabilities: [
      "Đọc thẻ RFID trong 1 giây",
      "Gửi thông báo đẩy SMS/App trong 5 phút",
      "Xuất báo cáo chuyên cần lớp học tự động"
    ],
    systemBoundaries: "Hệ thống bao gồm thiết bị phần cứng tại cổng trường và phần mềm máy chủ cloud.",
    interfaces: [
      "Tích hợp API SMS Brandname",
      "Tích hợp cơ sở dữ liệu học sinh của trường"
    ]
  },
  'Business Rules': [
    {
      id: "BR-001",
      name: "Quy tắc giờ muộn",
      description: "Học sinh check-in sau 07:30 sáng shall được đánh dấu là đi muộn.",
      ruleType: "Computation",
      source: "Quy định chuyên cần của Nhà trường",
      enforcement: "Mandatory",
      example: "Check-in lúc 07:31 sáng sẽ có trạng thái 'Đi muộn'"
    },
    {
      id: "BR-002",
      name: "Quy tắc gửi thông báo",
      description: "Hệ thống shall gửi thông báo điểm danh cho phụ huynh trong vòng tối đa 5 phút kể từ lúc học sinh check-in.",
      ruleType: "Action Enabler",
      source: "Quy định liên lạc Nhà trường - Gia đình",
      enforcement: "Mandatory"
    }
  ],
  'Constraints and Assumptions': {
    constraints: {
      technical: ["Hệ thống backend viết bằng Node.js", "Tương thích với đầu đọc RFID chuẩn ISO/IEC 14443"],
      business: ["Hoàn thành triển khai trước kỳ học mới (tháng 9/2026)"],
      timeline: ["Thời gian phát triển tối đa 6 tháng"],
      regulatory: ["Đảm bảo an toàn thông tin cá nhân học sinh theo Nghị định 13/2023/NĐ-CP"]
    },
    assumptions: {
      business: ["Phụ huynh học sinh đều sở hữu smartphone để cài app"],
      technical: ["Mạng Internet tại trường ổn định"],
      resources: ["Có đủ đội ngũ vận hành và cấp thẻ RFID cho học sinh"]
    },
    dependencies: ["Nhà cung cấp API SMS Brandname"]
  },
  'Risks and Issues': {
    risks: [
      {
        id: "RISK-001",
        description: "Đầu đọc RFID hoạt động không ổn định hoặc mất kết nối mạng tại cổng trường",
        probability: "Medium",
        impact: "High",
        mitigation: "Thiết lập chế độ offline cache lưu trữ lịch sử điểm danh tại cổng trường và đồng bộ ngay khi có mạng.",
        owner: "Dev Lead"
      }
    ],
    issues: [
      {
        id: "ISSUE-001",
        description: "Học sinh bị mất thẻ RFID thường xuyên trong tuần đầu tiên",
        severity: "Medium",
        status: "Open",
        resolution: "Thiết lập cơ chế cấp thẻ tạm thời hoặc cho phép điểm danh bằng mã PIN thủ công tại cổng"
      }
    ]
  },
  'Stakeholder Requirements': [
    {
      id: "SR-001",
      title: "Xem lịch sử điểm danh",
      description: "Phụ huynh shall có khả năng xem lịch sử điểm danh của con mình trong vòng 30 ngày gần nhất qua ứng dụng.",
      sourceStakeholder: "Phụ Huynh Học Sinh",
      priority: "Must",
      status: "Proposed",
      rationale: "Giúp phụ huynh nắm bắt chuyên cần dài hạn của con."
    }
  ],

  // PRD
  'Product Features': [
    {
      id: "FEAT-001",
      title: "Điểm danh RFID tự động",
      description: "Hệ thống shall ghi nhận lượt điểm danh của học sinh qua cổng trường bằng thẻ RFID trong vòng dưới 1 giây.",
      priority: "Must",
      rationale: "Thay thế quy trình điểm danh thủ công tốn thời gian.",
      source: "BR-001",
      verificationMethod: "Test",
      tracesFrom: ["BR-001"]
    },
    {
      id: "FEAT-002",
      title: "Thông báo tức thì cho phụ huynh",
      description: "Hệ thống shall tự động gửi thông báo đẩy đến ứng dụng của phụ huynh khi con check-in/out thành công.",
      priority: "Must",
      rationale: "Đảm bảo sự an tâm cho phụ huynh học sinh.",
      source: "BR-002",
      verificationMethod: "Demonstration",
      tracesFrom: ["BR-002", "SR-001"]
    }
  ],
  'User Stories & Use Cases': [
    {
      id: "US-001",
      role: "Học sinh",
      story: "As a Học sinh, I want to quét thẻ RFID tại cổng, so that tôi được điểm danh vào trường nhanh chóng.",
      preconditions: "Học sinh đã được cấp thẻ RFID và được kích hoạt trên hệ thống.",
      mainFlow: [
        "1. Học sinh đến gần cổng trường.",
        "2. Học sinh quét thẻ RFID trước thiết bị đọc thẻ.",
        "3. Thiết bị phát tiếng bíp và hiển thị đèn xanh lá.",
        "4. Lượt điểm danh được ghi nhận."
      ],
      alternativeFlows: [],
      exceptionFlows: [
        {
          condition: "Thẻ RFID chưa đăng ký",
          steps: [
            "1. Thiết bị hiển thị đèn đỏ và kêu bíp dài.",
            "2. Hệ thống ghi lại lịch sử lỗi check-in không hợp lệ."
          ]
        }
      ],
      postconditions: "Lịch sử điểm danh được lưu vào database với mốc thời gian thực.",
      tracesFrom: ["FEAT-001"]
    }
  ],
  'UI/UX Requirements': {
    personas: [
      {
        name: "Nguyễn Văn Tèo",
        role: "Học sinh lớp 10",
        needs: ["Điểm danh nhanh chóng không phải xếp hàng lâu"],
        painPoints: ["Hay quên thẻ RFID"]
      }
    ],
    userJourneys: ["Học sinh quẹt thẻ -> Hệ thống xử lý -> Phụ huynh nhận thông báo"],
    screenList: ["Màn hình đăng nhập", "Trang chủ di động cho phụ huynh", "Dashboard quản trị cho giáo viên"],
    navigationFlow: "Đăng nhập -> Trang chủ -> Xem chi tiết điểm danh",
    accessibility: ["Hỗ trợ chế độ tương phản cao", "Cỡ chữ có thể tùy biến lớn nhỏ"]
  },
  'Acceptance Criteria': [
    {
      id: "AC-001",
      storyRef: "US-001",
      criteria: "Given học sinh có thẻ RFID hợp lệ, When học sinh quét thẻ tại cổng trường, Then hệ thống ghi nhận lịch sử check-in chính xác trong cơ sở dữ liệu.",
      expectedResult: "Lịch sử check-in được lưu thành công kèm mã học sinh và timestamp thực."
    }
  ],

  // SAD
  'System Overview': {
    vision: "Kiến trúc hệ thống điểm danh HESD được xây dựng theo mô hình Client-Server hiện đại, tập trung vào tính sẵn sàng cao tại biên.",
    style: "Layered / Clean Architecture",
    techStack: {
      frontend: ["React.js", "Flutter"],
      backend: ["Node.js", "Express"],
      database: ["PostgreSQL", "Redis"],
      infra: ["AWS ECS", "Docker"]
    },
    c4Context: {
      description: "Sơ đồ ngữ cảnh kết nối hệ thống điểm danh HESD với thiết bị biên và hệ thống tin nhắn bên ngoài.",
      externalSystems: [
        {
          name: "API SMS Brandname",
          purpose: "Gửi SMS thông báo cho phụ huynh khi mạng 4G/App bị mất",
          type: "Outbound"
        }
      ]
    },
    c4Containers: [
      {
        name: "HESD API Backend Server",
        technology: "Node.js / Express",
        description: "Cung cấp các API endpoint phục vụ ứng dụng web, di động và đồng bộ thiết bị biên.",
        responsibility: "Xử lý nghiệp vụ chính và phân quyền"
      },
      {
        name: "HESD Database",
        technology: "PostgreSQL",
        description: "Lưu trữ thông tin học sinh, lịch sử điểm danh, cấu hình và người dùng.",
        responsibility: "Lưu trữ dữ liệu an toàn"
      }
    ]
  },
  'Component Design': {
    components: [
      {
        id: "COMP-001",
        name: "AttendanceController",
        containerRef: "HESD API Backend Server",
        responsibility: "Tiếp nhận các HTTP POST request ghi nhận lượt quẹt thẻ từ đầu đọc cổng trường.",
        tracesFrom: ["FEAT-001", "US-001"]
      }
    ],
    patterns: ["Controller-Service-Repository Pattern", "Dependency Injection"]
  },
  'Data Architecture': {
    dbType: "Relational (PostgreSQL)",
    entities: [
      {
        name: "students",
        description: "Lưu thông tin hồ sơ học sinh",
        attributes: [
          { name: "id", dataType: "UUID", constraints: ["PK"] },
          { name: "rfid_code", dataType: "VARCHAR(50)", constraints: ["Unique", "Not Null"] }
        ]
      }
    ],
    dataFlows: ["Học sinh quẹt thẻ -> Thiết bị gửi API POST -> DB ghi nhận log"],
    security: "Mã hóa AES-256 các cột thông tin nhạy cảm của học sinh như số điện thoại phụ huynh."
  },
  'Integration & API Design': {
    protocol: "REST",
    endpoints: [
      {
        id: "API-001",
        method: "POST",
        path: "/api/v1/attendance/checkin",
        description: "Endpoint ghi nhận lượt quẹt thẻ từ thiết bị đọc RFID cổng trường.",
        componentRef: "COMP-001"
      }
    ],
    auth: "JWT Bearer Token dành cho thiết bị biên và ứng dụng di động"
  },
  'Deployment View': {
    model: "Cloud-Native",
    environments: [
      {
        name: "Production",
        infraDescription: "AWS ECS chạy các Docker container có Auto-scaling",
        containersDeployed: ["HESD API Backend Server", "HESD Database"]
      }
    ],
    backupRecovery: "Daily snapshot lưu trên AWS S3, tự động khôi phục trong vòng dưới 15 phút."
  },
  'Architecture Decisions (ADR)': [
    {
      id: "ADR-001",
      title: "Sử dụng Node.js cho Backend API",
      status: "Accepted",
      context: "Hệ thống cần xử lý lượng request I/O lớn đồng thời tại các cổng trường vào đầu giờ sáng.",
      decision: "Lựa chọn Node.js vì mô hình non-blocking I/O hiệu năng cao.",
      consequences: "Giảm độ trễ API xuống dưới 50ms, đáp ứng tốc độ quẹt thẻ nhanh."
    }
  ],

  // Quality check report
  'quality-check': {
    summary: "Hệ thống yêu cầu điểm danh HESD đạt tiêu chuẩn chất lượng cao. Các yêu cầu chức năng sử dụng shall/should rõ ràng và có tính liên kết chặt chẽ.",
    score: 1.0,
    findings: []
  }
};

async function run() {
  console.log("🚀 Starting Requirement Tool automated simulation...");

  // Spawn index.js in stdin mode
  const child = spawn('node', ['index.js', '--mode', 'stdin', '--project', 'HESD_Demo'], {
    stdio: ['pipe', 'pipe', 'pipe']
  });

  const rlOut = readline.createInterface({ input: child.stdout });
  const rlErr = readline.createInterface({ input: child.stderr });

  rlErr.on('line', (line) => {
    const trimmed = line.trim();
    if (!trimmed) return;

    try {
      const msg = JSON.parse(trimmed);
      console.log(`[Harness stderr Request] Stage: \x1b[36m${msg.stage || 'Prompt'}\x1b[0m, Message: ${msg.message || ''}`);

      if (msg.status === 'need_input') {
        if (msg.stage === 'project-setup') {
          const response = {
            action: 'next',
            data: {
              projectOverview: {
                name: "HESD Attendance System",
                domain: "Education / HR",
                type: "new",
                description: "Hệ thống quản lý điểm danh và chấm công thông minh cho trường học, tích hợp RFID và nhận diện khuôn mặt."
              },
              members: [
                {
                  name: "Nguyễn Văn A",
                  role: "PM",
                  organization: "HESD",
                  raci: "Accountable",
                  approvalAuthority: true
                }
              ]
            }
          };
          console.log(`[Driver responds] Sending projectSetup payload...`);
          child.stdin.write(JSON.stringify(response) + '\n');
        } else if (msg.stage === 'requirements-elicitation') {
          const response = {
            action: 'next',
            data: context
          };
          console.log(`[Driver responds] Sending system context payload...`);
          child.stdin.write(JSON.stringify(response) + '\n');
        }
      } else if (msg.type === 'prompt') {
        const id = msg.id;
        const systemPrompt = msg.messages[0].content;
        const userPrompt = msg.messages[1].content;

        // Determine which section to respond to based on system/user prompt matching keys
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
          // Check if it's the quality audit step
          if (systemPrompt.includes("quality criteria") || systemPrompt.includes("Quality Check")) {
            console.log(`[Driver responds] Generating audit report...`);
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
      // Non-JSON line from stderr
      console.log(`[stderr raw]: ${trimmed}`);
    }
  });

  rlOut.on('line', (line) => {
    console.log(`[Harness stdout]: ${line}`);
  });

  child.on('exit', (code) => {
    console.log(`\n=== Pipeline Exit. Code: ${code} ===`);
    if (code === 0) {
      console.log("\n🎉 Demo completed successfully! All documents generated in output/ directory:");
      console.log("  - HESD_Demo_BRD.md");
      console.log("  - HESD_Demo_PRD.md");
      console.log("  - HESD_Demo_SAD.md");
      console.log("  - HESD_Demo_QualityReport.md");
      console.log("  - HESD_Demo_TraceabilityMatrix.md");
      console.log("  - HESD_Demo_data.json");
    }
  });
}

run();
