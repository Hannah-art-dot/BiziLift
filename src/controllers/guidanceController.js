class GuidanceController {
  static async getLegalizationSteps(req, res, next) {
    try {
      const { is_registered_business } = req.user;
      
      const steps = is_registered_business ? 
        this.getRegisteredBusinessSteps() : 
        this.getUnregisteredBusinessSteps();

      res.status(200).json({
        success: true,
        data: steps
      });
    } catch (error) {
      next(error);
    }
  }

  static async getDocumentTemplates(req, res, next) {
    try {
      const templates = [
        {
          id: 'business_plan',
          name: 'Business Plan Template',
          description: 'A comprehensive business plan template for small businesses',
          category: 'planning',
          download_url: '/templates/business-plan-template.pdf'
        },
        {
          id: 'invoice_template',
          name: 'Invoice Template',
          description: 'Professional invoice template for business transactions',
          category: 'finance',
          download_url: '/templates/invoice-template.pdf'
        },
        {
          id: 'tax_calculation',
          name: 'Tax Calculation Worksheet',
          description: 'Worksheet to help calculate business taxes',
          category: 'tax',
          download_url: '/templates/tax-calculation-worksheet.pdf'
        },
        {
          id: 'expense_tracker',
          name: 'Expense Tracker',
          description: 'Template to track business expenses',
          category: 'finance',
          download_url: '/templates/expense-tracker.pdf'
        }
      ];

      res.status(200).json({
        success: true,
        data: templates
      });
    } catch (error) {
      next(error);
    }
  }

  static async saveProgress(req, res, next) {
    try {
      const { step_id, completed, notes } = req.body;
      
      // In a real implementation, you would save this to a user_progress table
      // For now, we'll just return a success response
      
      res.status(200).json({
        success: true,
        message: 'Progress saved successfully',
        data: {
          step_id,
          completed,
          notes,
          saved_at: new Date()
        }
      });
    } catch (error) {
      next(error);
    }
  }

  static getRegisteredBusinessSteps() {
    return [
      {
        id: 'annual_renewal',
        title: 'Annual Business License Renewal',
        description: 'Renew your business license annually to maintain legal status',
        priority: 'high',
        estimated_time: '2-3 hours',
        requirements: ['Current business license', 'Updated business information', 'Renewal fee'],
        steps: [
          'Gather required documents',
          'Complete renewal application',
          'Pay renewal fees',
          'Submit application to local authority'
        ]
      },
      {
        id: 'tax_compliance',
        title: 'Maintain Tax Compliance',
        description: 'Ensure ongoing compliance with tax obligations',
        priority: 'high',
        estimated_time: '4-6 hours',
        requirements: ['Financial records', 'Tax identification number', 'Previous tax returns'],
        steps: [
          'Maintain accurate financial records',
          'File quarterly tax returns',
          'Pay estimated taxes',
          'Prepare annual tax return'
        ]
      },
      {
        id: 'insurance_review',
        title: 'Review Business Insurance',
        description: 'Regularly review and update business insurance coverage',
        priority: 'medium',
        estimated_time: '1-2 hours',
        requirements: ['Current insurance policies', 'Business risk assessment'],
        steps: [
          'Assess current coverage needs',
          'Compare insurance options',
          'Update coverage if needed',
          'Document insurance decisions'
        ]
      }
    ];
  }

  static getUnregisteredBusinessSteps() {
    return [
      {
        id: 'business_registration',
        title: 'Register Your Business',
        description: 'Choose and register your business structure',
        priority: 'high',
        estimated_time: '4-8 hours',
        requirements: ['Business name', 'Business address', 'Owner information', 'Registration fee'],
        steps: [
          'Choose business structure (LLC, Corporation, etc.)',
          'Check business name availability',
          'Complete registration application',
          'Pay registration fees',
          'Obtain business license'
        ]
      },
      {
        id: 'tax_id_application',
        title: 'Apply for Tax Identification Number',
        description: 'Obtain federal and state tax identification numbers',
        priority: 'high',
        estimated_time: '1-2 hours',
        requirements: ['Business registration documents', 'Owner SSN', 'Business information'],
        steps: [
          'Apply for EIN (Employer Identification Number)',
          'Register for state tax ID',
          'Obtain local tax permits if required'
        ]
      },
      {
        id: 'business_bank_account',
        title: 'Open Business Bank Account',
        description: 'Separate business finances from personal finances',
        priority: 'high',
        estimated_time: '2-3 hours',
        requirements: ['Business registration documents', 'Tax ID numbers', 'Initial deposit'],
        steps: [
          'Choose a business bank',
          'Gather required documents',
          'Complete account application',
          'Make initial deposit',
          'Set up online banking'
        ]
      },
      {
        id: 'business_insurance',
        title: 'Obtain Business Insurance',
        description: 'Protect your business with appropriate insurance coverage',
        priority: 'medium',
        estimated_time: '2-4 hours',
        requirements: ['Business information', 'Risk assessment', 'Insurance quotes'],
        steps: [
          'Assess business risks',
          'Research insurance options',
          'Get quotes from multiple providers',
          'Choose appropriate coverage',
          'Purchase insurance policies'
        ]
      },
      {
        id: 'accounting_setup',
        title: 'Set Up Business Accounting',
        description: 'Establish proper bookkeeping and accounting systems',
        priority: 'medium',
        estimated_time: '3-5 hours',
        requirements: ['Business bank account', 'Accounting software or system'],
        steps: [
          'Choose accounting method (cash vs accrual)',
          'Set up chart of accounts',
          'Implement bookkeeping system',
          'Establish record-keeping procedures'
        ]
      }
    ];
  }
}

module.exports = GuidanceController;
