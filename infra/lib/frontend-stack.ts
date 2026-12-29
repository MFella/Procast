import * as cdk from 'aws-cdk-lib';
import * as cloudfront from 'aws-cdk-lib/aws-cloudfront';
import * as origins from 'aws-cdk-lib/aws-cloudfront-origins';
import * as s3 from 'aws-cdk-lib/aws-s3';
import * as s3deploy from 'aws-cdk-lib/aws-s3-deployment';
import type { Construct } from 'constructs';

export interface FrontendStackProps extends cdk.StackProps {
  /** Directory with the built Angular app */
  assetPath: string;
}

// A CloudFront Function, not custom error pages: those apply to the whole
// distribution and would later turn API 404s into index.html.
const SPA_REWRITE = `
function handler(event) {
  var request = event.request;
  if (!request.uri.split('/').pop().includes('.')) {
    request.uri = '/index.html';
  }
  return request;
}
`;

export class FrontendStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props: FrontendStackProps) {
    super(scope, id, props);

    const bucket = new s3.Bucket(this, 'SiteBucket', {
      blockPublicAccess: s3.BlockPublicAccess.BLOCK_ALL,
      enforceSSL: true,
      // The content is a build output, safe to delete with the stack
      removalPolicy: cdk.RemovalPolicy.DESTROY,
      autoDeleteObjects: true,
    });

    const distribution = new cloudfront.Distribution(this, 'Distribution', {
      defaultRootObject: 'index.html',
      priceClass: cloudfront.PriceClass.PRICE_CLASS_100,
      defaultBehavior: {
        origin: origins.S3BucketOrigin.withOriginAccessControl(bucket),
        viewerProtocolPolicy:
          cloudfront.ViewerProtocolPolicy.REDIRECT_TO_HTTPS,
        functionAssociations: [
          {
            eventType: cloudfront.FunctionEventType.VIEWER_REQUEST,
            function: new cloudfront.Function(this, 'SpaRewrite', {
              code: cloudfront.FunctionCode.fromInline(SPA_REWRITE),
              runtime: cloudfront.FunctionRuntime.JS_2_0,
            }),
          },
        ],
      },
    });

    const source = s3deploy.Source.asset(props.assetPath);
    const hashed = ['*.js', '*.css'];

    // Hashed file names never change content. Old ones are kept so that
    // open tabs can still load their chunks after a deploy.
    const assets = new s3deploy.BucketDeployment(this, 'DeployHashed', {
      sources: [source],
      destinationBucket: bucket,
      exclude: ['*'],
      include: hashed,
      prune: false,
      cacheControl: [
        s3deploy.CacheControl.fromString('public,max-age=31536000,immutable'),
      ],
    });

    const pages = new s3deploy.BucketDeployment(this, 'DeployPages', {
      sources: [source],
      destinationBucket: bucket,
      exclude: hashed,
      cacheControl: [s3deploy.CacheControl.fromString('no-cache')],
      distribution,
    });
    // index.html must not point at files that are not uploaded yet
    pages.node.addDependency(assets);

    new cdk.CfnOutput(this, 'SiteUrl', {
      value: `https://${distribution.distributionDomainName}`,
    });
  }
}
